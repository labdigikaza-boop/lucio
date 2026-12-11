"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import {
  LOAN_PRODUCTS,
  calculateMonthlyPayment,
  formatCurrency,
  type LoanTypeId,
} from "@/lib/finance";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface LoanApplicationFormProps {
  locale: Locale;
  dict: Dictionary;
  initialType?: LoanTypeId;
  initialAmount?: number;
  initialMonths?: number;
}

type FieldName =
  | "amount"
  | "months"
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "monthlyIncome"
  | "consentPrivacy"
  | "consentCreditNotice";

type FieldErrors = Partial<Record<FieldName, string>>;

const PHONE_REGEX = /^[+\d\s().-]{6,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_ELEMENT_IDS: Record<FieldName, string> = {
  amount: "app-amount",
  months: "app-months",
  firstName: "app-firstName",
  lastName: "app-lastName",
  email: "app-email",
  phone: "app-phone",
  monthlyIncome: "app-income",
  consentPrivacy: "app-consentPrivacy",
  consentCreditNotice: "app-consentCreditNotice",
};

const STEP_1_FIELDS: FieldName[] = [
  "amount",
  "months",
  "firstName",
  "lastName",
  "email",
  "phone",
  "monthlyIncome",
];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
    >
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function LoanApplicationForm({
  locale,
  dict,
  initialType = "personal",
  initialAmount,
  initialMonths,
}: LoanApplicationFormProps) {
  const defaultSpec = LOAN_PRODUCTS[initialType] ?? LOAN_PRODUCTS.personal;

  const [step, setStep] = useState(0);
  const [loanType, setLoanType] = useState<LoanTypeId>(defaultSpec.id);
  const [amountInput, setAmountInput] = useState<string>(
    String(initialAmount ?? defaultSpec.defaultAmount),
  );
  const [amountEdited, setAmountEdited] = useState<boolean>(
    Boolean(initialAmount),
  );
  const [monthsInput, setMonthsInput] = useState<string>(
    String(initialMonths ?? defaultSpec.defaultMonths),
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [incomeInput, setIncomeInput] = useState<string>("3200");
  const [shortMessage, setShortMessage] = useState("");
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentCreditNotice, setConsentCreditNotice] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const spec = LOAN_PRODUCTS[loanType];
  const amount = Number(amountInput);
  const months = Math.floor(Number(monthsInput));
  const monthlyIncome = Number(incomeInput);

  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const safeMonths = Number.isFinite(months) ? Math.max(0, months) : 0;

  const getFieldValidationMessage = (field: FieldName): string | undefined => {
    const msgs = dict.applyPage.fieldErrors;
    switch (field) {
      case "amount":
        return !Number.isFinite(amount) || amount <= 0
          ? msgs.amount
          : undefined;
      case "months":
        return !Number.isFinite(months) || months < 1 || months > 600
          ? msgs.months
          : undefined;
      case "firstName":
        return firstName.trim().length < 2 ? msgs.firstName : undefined;
      case "lastName":
        return lastName.trim().length < 2 ? msgs.lastName : undefined;
      case "email":
        return !EMAIL_REGEX.test(email.trim()) ? msgs.email : undefined;
      case "phone":
        return !PHONE_REGEX.test(phone.trim()) ? msgs.phone : undefined;
      case "monthlyIncome":
        return !Number.isFinite(monthlyIncome) || monthlyIncome < 0
          ? msgs.monthlyIncome
          : undefined;
      case "consentPrivacy":
        return !consentPrivacy ? msgs.consentPrivacy : undefined;
      case "consentCreditNotice":
        return !consentCreditNotice ? msgs.consentCreditNotice : undefined;
    }
  };

  const clearFieldError = (field: FieldName) => {
    setErrorMsg(null);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFieldBlur = (field: FieldName) => {
    const msg = getFieldValidationMessage(field);
    setFieldErrors((prev) => {
      if (!msg) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: msg };
    });
  };

  const focusFirstError = (errors: FieldErrors, order: FieldName[]) => {
    const first = order.find((f) => Boolean(errors[f]));
    if (first && typeof document !== "undefined") {
      const el = document.getElementById(FIELD_ELEMENT_IDS[first]);
      el?.focus();
    }
  };

  const handleLoanTypeChange = (nextType: LoanTypeId) => {
    const nextSpec = LOAN_PRODUCTS[nextType];
    setLoanType(nextType);
    if (!amountEdited) {
      setAmountInput(String(nextSpec.defaultAmount));
      clearFieldError("amount");
    }
    setMonthsInput(String(nextSpec.defaultMonths));
    clearFieldError("months");
  };

  const effectiveRate = Math.min(3.0, spec.annualRatePercent);

  const estimatedMonthly = useMemo(() => {
    if (safeAmount <= 0 || safeMonths <= 0) return 0;
    return calculateMonthlyPayment(safeAmount, effectiveRate, safeMonths);
  }, [safeAmount, effectiveRate, safeMonths]);

  const debtRatio = useMemo(() => {
    if (!Number.isFinite(monthlyIncome) || monthlyIncome <= 0) return 0;
    return Math.min(100, Math.round((estimatedMonthly / monthlyIncome) * 100));
  }, [monthlyIncome, estimatedMonthly]);

  const validateFirstStep = (): boolean => {
    setErrorMsg(null);
    const nextErrors: FieldErrors = {};
    for (const field of STEP_1_FIELDS) {
      const msg = getFieldValidationMessage(field);
      if (msg) nextErrors[field] = msg;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMsg(dict.applyPage.errorValidation);
      focusFirstError(nextErrors, STEP_1_FIELDS);
      return false;
    }

    setFieldErrors({});
    return true;
  };

  const handleNext = () => {
    if (validateFirstStep()) {
      setStep(1);
    }
  };

  const handleReset = () => {
    setReferenceId(null);
    setStep(0);
    setFieldErrors({});
    setErrorMsg(null);
    setConsentPrivacy(false);
    setConsentCreditNotice(false);
    setShortMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const consentErrors: FieldErrors = {};
    const privacyMsg = getFieldValidationMessage("consentPrivacy");
    const creditMsg = getFieldValidationMessage("consentCreditNotice");
    if (privacyMsg) consentErrors.consentPrivacy = privacyMsg;
    if (creditMsg) consentErrors.consentCreditNotice = creditMsg;

    if (Object.keys(consentErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...consentErrors }));
      setErrorMsg(dict.applyPage.errorValidation);
      focusFirstError(consentErrors, ["consentPrivacy", "consentCreditNotice"]);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          loanType,
          amount: safeAmount,
          months: safeMonths,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          monthlyIncome: Number.isFinite(monthlyIncome) ? monthlyIncome : 0,
          shortMessage: shortMessage.trim() || undefined,
          consentPrivacy,
          consentCreditNotice,
          website,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        code?: string;
        issues?: string[];
      };

      if (response.status === 429) {
        setErrorMsg(dict.applyPage.errorRateLimit);
        return;
      }

      if (response.status === 502 || response.status === 503) {
        setErrorMsg(dict.applyPage.errorDelivery);
        return;
      }

      if (response.status === 400 && data.issues && data.issues.length > 0) {
        const mapped: FieldErrors = {};
        let hasStep1Issue = false;
        for (const issue of data.issues) {
          if (issue in dict.applyPage.fieldErrors) {
            const key = issue as FieldName;
            mapped[key] = dict.applyPage.fieldErrors[key];
            if (STEP_1_FIELDS.includes(key)) {
              hasStep1Issue = true;
            }
          }
        }
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
          if (hasStep1Issue) setStep(0);
        }
        setErrorMsg(dict.applyPage.errorValidation);
        return;
      }

      if (!response.ok || !data.ok || !data.referenceId) {
        setErrorMsg(dict.applyPage.errorGeneric);
        return;
      }

      setReferenceId(data.referenceId);
    } catch {
      setErrorMsg(dict.applyPage.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field: FieldName, mono = false) =>
    `mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none transition ${
      mono ? "font-mono " : ""
    }${
      fieldErrors[field]
        ? "border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-500/20"
        : "border-slate-300 bg-white focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
    }`;

  if (referenceId) {
    return (
      <div className="rounded-2xl border border-emerald-700/20 bg-white p-8 text-center executive-shadow">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-bold text-navy-900">
          {dict.applyPage.successTitle}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
          {dict.applyPage.successSubtitle}
        </p>
        <div className="mx-auto mt-6 inline-block rounded-xl border border-gold-500/30 bg-gold-100/60 px-6 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {dict.applyPage.referenceLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-navy-900">
            {referenceId}
          </p>
        </div>
        <div className="mt-8">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-800"
          >
            {dict.applyPage.buttons.newRequest}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-2 gap-3">
        {dict.applyPage.steps.map((label, idx) => {
          const active = idx === step;
          const completed = idx < step;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
                active
                  ? "border-navy-900 bg-navy-900 text-white"
                  : completed
                    ? "border-emerald-700/30 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/10 font-mono text-[11px]">
                {idx + 1}
              </span>
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8 lg:col-span-8"
        >
          {/* Honeypot field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="app-website">Website</label>
            <input
              id="app-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {step === 0 && (
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="app-loanType"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.loanType}
                  </label>
                  <select
                    id="app-loanType"
                    value={loanType}
                    onChange={(e) =>
                      handleLoanTypeChange(e.target.value as LoanTypeId)
                    }
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                  >
                    {(Object.keys(LOAN_PRODUCTS) as LoanTypeId[]).map((id) => (
                      <option key={id} value={id}>
                        {dict.products[id].name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="app-amount"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.amount}
                  </label>
                  <input
                    id="app-amount"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    step="any"
                    required
                    aria-invalid={Boolean(fieldErrors.amount)}
                    aria-describedby={
                      fieldErrors.amount ? "err-amount" : undefined
                    }
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setAmountEdited(true);
                      clearFieldError("amount");
                    }}
                    onBlur={() => handleFieldBlur("amount")}
                    className={inputClass("amount", true)}
                  />
                  <FieldError id="err-amount" message={fieldErrors.amount} />
                </div>

                <div>
                  <label
                    htmlFor="app-months"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.months}
                  </label>
                  <input
                    id="app-months"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={600}
                    step={1}
                    required
                    aria-invalid={Boolean(fieldErrors.months)}
                    aria-describedby={
                      fieldErrors.months ? "err-months" : undefined
                    }
                    value={monthsInput}
                    onChange={(e) => {
                      setMonthsInput(e.target.value);
                      clearFieldError("months");
                    }}
                    onBlur={() => handleFieldBlur("months")}
                    className={inputClass("months", true)}
                  />
                  <FieldError id="err-months" message={fieldErrors.months} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="app-firstName"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.firstName}
                  </label>
                  <input
                    id="app-firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    maxLength={80}
                    aria-invalid={Boolean(fieldErrors.firstName)}
                    aria-describedby={
                      fieldErrors.firstName ? "err-firstName" : undefined
                    }
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearFieldError("firstName");
                    }}
                    onBlur={() => handleFieldBlur("firstName")}
                    className={inputClass("firstName")}
                  />
                  <FieldError
                    id="err-firstName"
                    message={fieldErrors.firstName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-lastName"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.lastName}
                  </label>
                  <input
                    id="app-lastName"
                    type="text"
                    autoComplete="family-name"
                    required
                    maxLength={80}
                    aria-invalid={Boolean(fieldErrors.lastName)}
                    aria-describedby={
                      fieldErrors.lastName ? "err-lastName" : undefined
                    }
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearFieldError("lastName");
                    }}
                    onBlur={() => handleFieldBlur("lastName")}
                    className={inputClass("lastName")}
                  />
                  <FieldError
                    id="err-lastName"
                    message={fieldErrors.lastName}
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="app-email"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.email}
                  </label>
                  <input
                    id="app-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={120}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "err-email" : undefined
                    }
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError("email");
                    }}
                    onBlur={() => handleFieldBlur("email")}
                    className={inputClass("email")}
                  />
                  <FieldError id="err-email" message={fieldErrors.email} />
                </div>

                <div>
                  <label
                    htmlFor="app-phone"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.phone}
                  </label>
                  <input
                    id="app-phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={30}
                    placeholder="+33 6 00 00 00 00"
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? "err-phone" : undefined
                    }
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError("phone");
                    }}
                    onBlur={() => handleFieldBlur("phone")}
                    className={inputClass("phone")}
                  />
                  <FieldError id="err-phone" message={fieldErrors.phone} />
                </div>

                <div>
                  <label
                    htmlFor="app-income"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.monthlyIncome}
                  </label>
                  <input
                    id="app-income"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step="any"
                    required
                    aria-invalid={Boolean(fieldErrors.monthlyIncome)}
                    aria-describedby={
                      fieldErrors.monthlyIncome ? "err-income" : undefined
                    }
                    value={incomeInput}
                    onChange={(e) => {
                      setIncomeInput(e.target.value);
                      clearFieldError("monthlyIncome");
                    }}
                    onBlur={() => handleFieldBlur("monthlyIncome")}
                    className={inputClass("monthlyIncome", true)}
                  />
                  <FieldError
                    id="err-income"
                    message={fieldErrors.monthlyIncome}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="app-shortMessage"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {dict.applyPage.fields.shortMessage}
                </label>
                <textarea
                  id="app-shortMessage"
                  rows={3}
                  maxLength={500}
                  placeholder={dict.applyPage.fields.shortMessagePlaceholder}
                  value={shortMessage}
                  onChange={(e) => setShortMessage(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/10"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-ivory-50 p-5 text-sm">
                <p className="font-semibold text-navy-900">
                  {firstName.trim()} {lastName.trim()} — {email.trim()}
                </p>
                <p className="mt-1 text-slate-600">{phone.trim()}</p>
                <p className="mt-2 font-medium text-navy-800">
                  {dict.products[loanType].name} ·{" "}
                  {formatCurrency(safeAmount, locale)} · {safeMonths}{" "}
                  {dict.simulator.monthsUnit}
                </p>
                {shortMessage.trim().length > 0 && (
                  <p className="mt-2 border-t border-slate-200 pt-2 text-xs text-slate-600">
                    {shortMessage.trim()}
                  </p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    id="app-consentPrivacy"
                    type="checkbox"
                    checked={consentPrivacy}
                    aria-invalid={Boolean(fieldErrors.consentPrivacy)}
                    aria-describedby={
                      fieldErrors.consentPrivacy
                        ? "err-consentPrivacy"
                        : undefined
                    }
                    onChange={(e) => {
                      setConsentPrivacy(e.target.checked);
                      clearFieldError("consentPrivacy");
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-navy-900"
                  />
                  <span>{dict.applyPage.fields.consentPrivacy}</span>
                </label>
                <FieldError
                  id="err-consentPrivacy"
                  message={fieldErrors.consentPrivacy}
                />
              </div>

              <div>
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    id="app-consentCreditNotice"
                    type="checkbox"
                    checked={consentCreditNotice}
                    aria-invalid={Boolean(fieldErrors.consentCreditNotice)}
                    aria-describedby={
                      fieldErrors.consentCreditNotice
                        ? "err-consentCreditNotice"
                        : undefined
                    }
                    onChange={(e) => {
                      setConsentCreditNotice(e.target.checked);
                      clearFieldError("consentCreditNotice");
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-navy-900"
                  />
                  <span>{dict.applyPage.fields.consentCreditNotice}</span>
                </label>
                <FieldError
                  id="err-consentCreditNotice"
                  message={fieldErrors.consentCreditNotice}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{errorMsg}</p>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(0);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ivory-100"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{dict.applyPage.buttons.previous}</span>
              </button>
            ) : (
              <span />
            )}

            {step === 0 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
              >
                <span>{dict.applyPage.buttons.next}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-navy-950 hover:bg-gold-400 disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? dict.applyPage.buttons.submitting
                    : dict.applyPage.buttons.submit}
                </span>
              </button>
            )}
          </div>
        </form>

        <aside className="rounded-2xl bg-navy-900 p-6 text-white executive-shadow lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{dict.applyPage.summaryTitle}</span>
          </div>

          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">
                {dict.applyPage.fields.loanType}
              </dt>
              <dd className="font-semibold text-white">
                {dict.products[loanType].name}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">{dict.simulator.amountLabel}</dt>
              <dd className="font-mono font-semibold tabular-nums">
                {formatCurrency(safeAmount, locale)}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">
                {dict.simulator.durationLabel}
              </dt>
              <dd className="font-mono font-semibold tabular-nums">
                {safeMonths} {dict.simulator.monthsUnit}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">
                {dict.applyPage.estimatedMonthly}
              </dt>
              <dd className="font-mono text-lg font-bold text-gold-400 tabular-nums">
                {formatCurrency(estimatedMonthly, locale)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">
                {dict.applyPage.debtRatioLabel}
              </dt>
              <dd
                className={`font-mono font-semibold tabular-nums ${
                  debtRatio > 38 ? "text-amber-300" : "text-emerald-300"
                }`}
              >
                {debtRatio} %
              </dd>
            </div>
          </dl>

          <p className="mt-6 rounded-xl bg-white/5 p-3.5 text-xs leading-relaxed text-slate-300">
            {dict.brand.creditWarning}
          </p>
        </aside>
      </div>
    </div>
  );
}
