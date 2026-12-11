"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, ChevronDown, ChevronUp } from "lucide-react";
import {
  LOAN_PRODUCTS,
  calculateLoanSummary,
  formatCurrency,
  type LoanTypeId,
} from "@/lib/finance";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface LoanSimulatorProps {
  locale: Locale;
  dict: Dictionary;
  initialType?: LoanTypeId;
  initialAmount?: number;
  initialMonths?: number;
  compact?: boolean;
}

const LOAN_TYPES: LoanTypeId[] = [
  "personal",
  "mortgage",
  "business",
  "consolidation",
  "equipment",
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function LoanSimulator({
  locale,
  dict,
  initialType = "personal",
  initialAmount,
  initialMonths,
  compact = false,
}: LoanSimulatorProps) {
  const validInitialType = LOAN_TYPES.includes(initialType)
    ? initialType
    : "personal";
  const initialSpec = LOAN_PRODUCTS[validInitialType];

  const [loanType, setLoanType] = useState<LoanTypeId>(validInitialType);
  const [amount, setAmount] = useState<number>(
    initialAmount
      ? clamp(initialAmount, initialSpec.minAmount, initialSpec.maxAmount)
      : initialSpec.defaultAmount,
  );
  const [months, setMonths] = useState<number>(
    initialMonths
      ? clamp(initialMonths, initialSpec.minMonths, initialSpec.maxMonths)
      : initialSpec.defaultMonths,
  );
  const [annualRate, setAnnualRate] = useState<number>(
    clamp(initialSpec.annualRatePercent, 1.2, 3.0),
  );
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  const spec = LOAN_PRODUCTS[loanType];

  const handleLoanTypeChange = (nextType: LoanTypeId) => {
    const nextSpec = LOAN_PRODUCTS[nextType];
    setLoanType(nextType);
    setAmount(nextSpec.defaultAmount);
    setMonths(nextSpec.defaultMonths);
    setAnnualRate(clamp(nextSpec.annualRatePercent, 1.2, 3.0));
    setShowFullSchedule(false);
  };

  const summary = useMemo(
    () => calculateLoanSummary(amount, annualRate, months),
    [amount, annualRate, months],
  );

  const principalRatio =
    summary.totalPayment > 0
      ? Math.round((summary.principal / summary.totalPayment) * 100)
      : 100;

  const visibleSchedule = showFullSchedule
    ? summary.schedule
    : summary.schedule.slice(0, 12);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 executive-shadow sm:p-8 lg:col-span-7">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              {dict.simulator.loanTypeLabel}
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {LOAN_TYPES.map((typeId) => {
                const active = loanType === typeId;
                return (
                  <button
                    key={typeId}
                    type="button"
                    onClick={() => handleLoanTypeChange(typeId)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "border-navy-900 bg-navy-900 text-white shadow-xs"
                        : "border-slate-200 bg-ivory-50 text-slate-700 hover:border-gold-500/50 hover:bg-ivory-100"
                    }`}
                  >
                    {dict.products[typeId].name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 space-y-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="sim-amount"
                  className="text-sm font-semibold text-navy-900"
                >
                  {dict.simulator.amountLabel}
                </label>
                <span className="font-mono text-lg font-bold text-navy-900 tabular-nums">
                  {formatCurrency(amount, locale)}
                </span>
              </div>
              <input
                id="sim-amount"
                type="range"
                min={spec.minAmount}
                max={spec.maxAmount}
                step={spec.amountStep}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-ivory-200 accent-navy-900"
              />
              <div className="mt-1.5 flex justify-between text-xs text-slate-500 tabular-nums">
                <span>{formatCurrency(spec.minAmount, locale)}</span>
                <span>{formatCurrency(spec.maxAmount, locale)}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="sim-months"
                  className="text-sm font-semibold text-navy-900"
                >
                  {dict.simulator.durationLabel}
                </label>
                <span className="font-mono text-lg font-bold text-navy-900 tabular-nums">
                  {months} {dict.simulator.monthsUnit}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({(months / 12).toFixed(1)} {dict.simulator.yearsUnit})
                  </span>
                </span>
              </div>
              <input
                id="sim-months"
                type="range"
                min={spec.minMonths}
                max={spec.maxMonths}
                step={6}
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-ivory-200 accent-navy-900"
              />
              <div className="mt-1.5 flex justify-between text-xs text-slate-500 tabular-nums">
                <span>
                  {spec.minMonths} {dict.simulator.monthsUnit}
                </span>
                <span>
                  {spec.maxMonths} {dict.simulator.monthsUnit}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-gold-500/30 bg-gold-100/50 p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="sim-rate"
                  className="font-semibold text-navy-900"
                >
                  {dict.simulator.rateLabel}
                </label>
                <span className="font-mono text-base font-bold text-gold-600 tabular-nums">
                  {annualRate.toFixed(2)} %
                </span>
              </div>
              <input
                id="sim-rate"
                type="range"
                min={1.2}
                max={3.0}
                step={0.05}
                value={annualRate}
                onChange={(e) => setAnnualRate(clamp(Number(e.target.value), 1.2, 3.0))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-ivory-200 accent-gold-600"
              />
              <div className="mt-1.5 flex justify-between text-xs text-slate-500 tabular-nums">
                <span>1,20 %</span>
                <span>3,00 %</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-navy-900 p-6 text-white executive-shadow sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-400">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{dict.products[loanType].name}</span>
            </div>

            <p className="mt-5 text-sm text-slate-300">
              {dict.simulator.monthlyPaymentLabel}
            </p>
            <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl">
              {formatCurrency(summary.monthlyPayment, locale)}
            </p>

            <div className="mt-6">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-800">
                <div
                  className="h-full bg-gold-400 transition-all duration-300"
                  style={{ width: `${principalRatio}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-sm">
                <div>
                  <p className="text-xs text-slate-400">
                    {dict.simulator.totalInterestLabel}
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-gold-400 tabular-nums">
                    {formatCurrency(summary.totalInterest, locale)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">
                    {dict.simulator.totalAmountLabel}
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                    {formatCurrency(summary.totalPayment, locale)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <Link
              href={`/${locale}/demande?type=${loanType}&amount=${amount}&months=${months}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-sm font-bold text-navy-950 transition hover:bg-gold-400"
            >
              <span>{dict.simulator.applyWithParams}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              {dict.simulator.indicativeNote}
            </p>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white executive-shadow">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <h2 className="font-serif text-xl font-bold text-navy-900">
              {dict.simulator.scheduleTitle}
            </h2>
            {summary.schedule.length > 12 && (
              <button
                type="button"
                onClick={() => setShowFullSchedule((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
              >
                <span>
                  {showFullSchedule
                    ? dict.simulator.scheduleToggleHide
                    : dict.simulator.scheduleToggleShow}
                </span>
                {showFullSchedule ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-ivory-100 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left">
                    {dict.simulator.colMonth}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    {dict.simulator.colPayment}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    {dict.simulator.colPrincipal}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    {dict.simulator.colInterest}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    {dict.simulator.colBalance}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums sm:text-sm">
                {visibleSchedule.map((row) => (
                  <tr key={row.month} className="hover:bg-ivory-50">
                    <td className="px-4 py-2.5 font-semibold text-navy-900">
                      #{row.month}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-800">
                      {formatCurrency(row.payment, locale)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-emerald-700">
                      {formatCurrency(row.principalPart, locale)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-amber-700">
                      {formatCurrency(row.interestPart, locale)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-navy-900">
                      {formatCurrency(row.remainingBalance, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
