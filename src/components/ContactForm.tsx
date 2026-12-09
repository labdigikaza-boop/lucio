"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface ContactFormProps {
  locale: Locale;
  dict: Dictionary;
}

export function ContactForm({ locale, dict }: ContactFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setReferenceId(null);

    if (
      fullName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      subject.trim().length < 3 ||
      message.trim().length < 10 ||
      !consentPrivacy
    ) {
      setErrorMsg(dict.contactPage.errorMessage);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          fullName: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          consentPrivacy,
          website,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
      };
      if (response.status === 429) {
        setErrorMsg(dict.applyPage.errorRateLimit);
        return;
      }
      if (response.status === 502 || response.status === 503) {
        setErrorMsg(dict.applyPage.errorDelivery);
        return;
      }
      if (!response.ok || !data.ok || !data.referenceId) {
        setErrorMsg(dict.contactPage.errorMessage);
        return;
      }
      setReferenceId(data.referenceId);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setConsentPrivacy(false);
    } catch {
      setErrorMsg(dict.contactPage.errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8"
    >
      <h2 className="font-serif text-2xl font-bold text-navy-900">
        {dict.contactPage.formTitle}
      </h2>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-sm font-semibold text-navy-900"
            >
              {dict.contactPage.fullName}
            </label>
            <input
              id="contact-name"
              type="text"
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-semibold text-navy-900"
            >
              {dict.contactPage.email}
            </label>
            <input
              id="contact-email"
              type="email"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-semibold text-navy-900"
          >
            {dict.contactPage.subject}
          </label>
          <input
            id="contact-subject"
            type="text"
            maxLength={150}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-sm font-semibold text-navy-900"
          >
            {dict.contactPage.message}
          </label>
          <textarea
            id="contact-message"
            rows={4}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-navy-900 focus:border-navy-900 focus:outline-none"
          />
        </div>

        <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <input
            type="checkbox"
            checked={consentPrivacy}
            onChange={(e) => setConsentPrivacy(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 accent-navy-900"
          />
          <span>{dict.contactPage.consentPrivacy}</span>
        </label>

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMsg}
          </p>
        )}

        {referenceId && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-700/20 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              {dict.contactPage.successMessage}{" "}
              <span className="font-mono font-bold">{referenceId}</span>
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
        >
          <Send className="h-4 w-4 text-gold-400" aria-hidden="true" />
          <span>
            {submitting ? dict.contactPage.submitting : dict.contactPage.submit}
          </span>
        </button>
      </div>
    </form>
  );
}
