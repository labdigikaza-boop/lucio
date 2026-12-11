export type LoanTypeId =
  | "personal"
  | "mortgage"
  | "business"
  | "consolidation"
  | "equipment";

export interface LoanProductSpec {
  id: LoanTypeId;
  minAmount: number;
  maxAmount: number;
  defaultAmount: number;
  amountStep: number;
  minMonths: number;
  maxMonths: number;
  defaultMonths: number;
  annualRatePercent: number;
  minAprPercent: number;
  maxAprPercent: number;
}

export const LOAN_PRODUCTS: Record<LoanTypeId, LoanProductSpec> = {
  personal: {
    id: "personal",
    minAmount: 2000,
    maxAmount: 75000,
    defaultAmount: 15000,
    amountStep: 500,
    minMonths: 12,
    maxMonths: 84,
    defaultMonths: 48,
    annualRatePercent: 2.25,
    minAprPercent: 1.5,
    maxAprPercent: 3.0,
  },
  mortgage: {
    id: "mortgage",
    minAmount: 50000,
    maxAmount: 1500000,
    defaultAmount: 250000,
    amountStep: 5000,
    minMonths: 60,
    maxMonths: 300,
    defaultMonths: 240,
    annualRatePercent: 1.65,
    minAprPercent: 1.2,
    maxAprPercent: 2.6,
  },
  business: {
    id: "business",
    minAmount: 10000,
    maxAmount: 500000,
    defaultAmount: 80000,
    amountStep: 2500,
    minMonths: 12,
    maxMonths: 120,
    defaultMonths: 60,
    annualRatePercent: 2.1,
    minAprPercent: 1.4,
    maxAprPercent: 2.9,
  },
  consolidation: {
    id: "consolidation",
    minAmount: 5000,
    maxAmount: 150000,
    defaultAmount: 35000,
    amountStep: 1000,
    minMonths: 24,
    maxMonths: 144,
    defaultMonths: 72,
    annualRatePercent: 2.4,
    minAprPercent: 1.6,
    maxAprPercent: 3.0,
  },
  equipment: {
    id: "equipment",
    minAmount: 3000,
    maxAmount: 120000,
    defaultAmount: 24000,
    amountStep: 500,
    minMonths: 12,
    maxMonths: 84,
    defaultMonths: 48,
    annualRatePercent: 1.95,
    minAprPercent: 1.3,
    maxAprPercent: 2.8,
  },
};

export interface AmortizationRow {
  month: number;
  payment: number;
  principalPart: number;
  interestPart: number;
  remainingBalance: number;
}

export interface LoanSummary {
  principal: number;
  months: number;
  annualRatePercent: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortizationRow[];
}

function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) {
    return 0;
  }
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) {
    return roundCents(principal / months);
  }
  const factor = Math.pow(1 + monthlyRate, months);
  return roundCents((principal * (monthlyRate * factor)) / (factor - 1));
}

export function calculateLoanSummary(
  principal: number,
  annualRatePercent: number,
  months: number,
): LoanSummary {
  const safePrincipal = Math.max(0, roundCents(principal));
  const safeMonths = Math.max(1, Math.floor(months));
  const safeRate = Math.max(0, annualRatePercent);

  const monthlyPayment = calculateMonthlyPayment(
    safePrincipal,
    safeRate,
    safeMonths,
  );
  const monthlyRate = safeRate / 100 / 12;

  const schedule: AmortizationRow[] = [];
  let remaining = safePrincipal;
  let totalPayment = 0;
  let totalInterest = 0;

  for (let m = 1; m <= safeMonths; m++) {
    const interestPart = roundCents(remaining * monthlyRate);
    let principalPart = roundCents(monthlyPayment - interestPart);
    let payment = monthlyPayment;

    if (m === safeMonths || principalPart > remaining) {
      principalPart = roundCents(remaining);
      payment = roundCents(principalPart + interestPart);
    }

    remaining = roundCents(Math.max(0, remaining - principalPart));
    totalPayment = roundCents(totalPayment + payment);
    totalInterest = roundCents(totalInterest + interestPart);

    schedule.push({
      month: m,
      payment,
      principalPart,
      interestPart,
      remainingBalance: remaining,
    });
  }

  return {
    principal: safePrincipal,
    months: safeMonths,
    annualRatePercent: safeRate,
    monthlyPayment,
    totalPayment,
    totalInterest,
    schedule,
  };
}

const INTL_LOCALE_MAP: Record<string, string> = {
  fr: "fr-FR",
  en: "en-IE",
  es: "es-ES",
  de: "de-DE",
  it: "it-IT",
  pt: "pt-PT",
  nl: "nl-NL",
  da: "da-DK",
  sv: "sv-SE",
};

export function formatCurrency(amount: number, locale: string): string {
  const intlLocale = INTL_LOCALE_MAP[locale] ?? "fr-FR";
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, locale: string): string {
  const intlLocale = INTL_LOCALE_MAP[locale] ?? "fr-FR";
  return new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  }).format(value);
}
