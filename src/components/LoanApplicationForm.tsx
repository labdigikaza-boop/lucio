"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, AlertTriangle, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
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

type EmploymentStatus =
  | "employed"
  | "self_employed"
  | "executive"
  | "retired"
  | "other";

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
  const [amount, setAmount] = useState<number>(
    initialAmount ?? defaultSpec.defaultAmount,
  );
  const [months, setMonths] = useState<number>(
    initialMonths ?? defaultSpec.defaultMonths,
  );
  const [purpose, setPurpose] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("France");
  const [employmentStatus, setEmploymentStatus] =
    useState<EmploymentStatus>("employed");
  const [monthlyIncome, setMonthlyIncome] = useState<number>(3200);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(850);
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentCreditNotice, setConsentCreditNotice] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const spec = LOAN_PRODUCTS[loanType];

  const estimatedMonthly = useMemo(
    () => calculateMonthlyPayment(amount, spec.annualRatePercent, months),
    [amount, spec.annualRatePercent, months],
  );

  const debtRatio = useMemo(() => {
    if (monthlyIncome <= 0) return 0;
    return Math.min(
      100,
      Math.round(((monthlyExpenses + estimatedMonthly) / monthlyIncome) * 100),
    );
  }, [monthlyIncome, monthlyExpenses, estimatedMonthly]);

  const validateCurrentStep = (): boolean => {
    setErrorMsg(null);
    if (step === 0) {
      if (amount < 2000 || amount > 1500000 || months < 12 || months > 300 || purpose.trim().length < 3) {
        setErrorMsg(dict.applyPage.errorValidation);
        return false;
      }
    } else if (step === 1) {
      if (
        firstName.trim().length < 2 ||
        lastName.trim().length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        phone.trim().length < 6 ||
        country.trim().length < 2
      ) {
        setErrorMsg(dict.applyPage.errorValidation);
        return false;
      }
    } else if (step === 2) {
      if (monthlyIncome < 500 || monthlyExpenses < 0) {
        setErrorMsg(dict.applyPage.errorValidation);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep((prev) => Math.min(3, prev + 1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentPrivacy || !consentCreditNotice) {
      setErrorMsg(dict.applyPage.errorValidation);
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
          amount,
          months,
          purpose,
          firstName,
          lastName,
          email,
          phone,
          country,
          employmentStatus,
          monthlyIncome,
          monthlyExpenses,
          consentPrivacy,
          consentCreditNotice,
          website,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        code?: string;
      };

      if (response.status === 429) {
        setErrorMsg(dict.applyPage.errorRateLimit);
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
            onClick={() => {
              setReferenceId(null);
              setStep(0);
            }}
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
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>{dict.applyPage.previewBanner}</p>
      </div>

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {dict.applyPage.steps.map((label, idx) => {
          const active = idx === step;
          const completed = idx < step;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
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
                  onChange={(e) => setLoanType(e.target.value as LoanTypeId)}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                >
                  {(Object.keys(LOAN_PRODUCTS) as LoanTypeId[]).map((id) => (
                    <option key={id} value={id}>
                      {dict.products[id].name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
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
                    min={2000}
                    max={1500000}
                    step={500}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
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
                    min={12}
                    max={300}
                    step={6}
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="app-purpose"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {dict.applyPage.fields.purpose}
                </label>
                <input
                  id="app-purpose"
                  type="text"
                  maxLength={200}
                  placeholder={dict.applyPage.fields.purposePlaceholder}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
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
                    maxLength={80}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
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
                    maxLength={80}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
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
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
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
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="app-country"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {dict.applyPage.fields.country}
                </label>
                <input
                  id="app-country"
                  type="text"
                  maxLength={80}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="app-employment"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {dict.applyPage.fields.employmentStatus}
                </label>
                <select
                  id="app-employment"
                  value={employmentStatus}
                  onChange={(e) =>
                    setEmploymentStatus(e.target.value as EmploymentStatus)
                  }
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                >
                  {(
                    Object.keys(
                      dict.applyPage.employmentOptions,
                    ) as EmploymentStatus[]
                  ).map((key) => (
                    <option key={key} value={key}>
                      {dict.applyPage.employmentOptions[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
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
                    min={500}
                    max={500000}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="app-expenses"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {dict.applyPage.fields.monthlyExpenses}
                  </label>
                  <input
                    id="app-expenses"
                    type="number"
                    min={0}
                    max={500000}
                    value={monthlyExpenses}
                    onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-ivory-50 p-4 text-sm">
                <p className="font-semibold text-navy-900">
                  {firstName} {lastName} — {email}
                </p>
                <p className="mt-1 text-slate-600">
                  {dict.products[loanType].name} ·{" "}
                  {formatCurrency(amount, locale)} · {months}{" "}
                  {dict.simulator.monthsUnit}
                </p>
                <p className="mt-1 text-xs text-slate-500">{purpose}</p>
              </div>

              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={consentPrivacy}
                  onChange={(e) => setConsentPrivacy(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-navy-900"
                />
                <span>{dict.applyPage.fields.consentPrivacy}</span>
              </label>

              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={consentCreditNotice}
                  onChange={(e) => setConsentCreditNotice(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-navy-900"
                />
                <span>{dict.applyPage.fields.consentCreditNotice}</span>
              </label>
            </div>
          )}

          {errorMsg && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {errorMsg}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep((prev) => Math.max(0, prev - 1));
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ivory-100"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{dict.applyPage.buttons.previous}</span>
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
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
              <dt className="text-slate-300">{dict.applyPage.fields.loanType}</dt>
              <dd className="font-semibold text-white">
                {dict.products[loanType].name}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">{dict.simulator.amountLabel}</dt>
              <dd className="font-mono font-semibold tabular-nums">
                {formatCurrency(amount, locale)}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">{dict.simulator.durationLabel}</dt>
              <dd className="font-mono font-semibold tabular-nums">
                {months} {dict.simulator.monthsUnit}
              </dd>
            </div>
            <div className="flex justify-between border-b border-white/10 pb-3">
              <dt className="text-slate-300">{dict.applyPage.estimatedMonthly}</dt>
              <dd className="font-mono text-lg font-bold text-gold-400 tabular-nums">
                {formatCurrency(estimatedMonthly, locale)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">{dict.applyPage.debtRatioLabel}</dt>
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
