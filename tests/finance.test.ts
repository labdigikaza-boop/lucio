import { describe, expect, it } from "vitest";
import {
  LOAN_PRODUCTS,
  calculateLoanSummary,
  calculateMonthlyPayment,
  formatCurrency,
} from "@/lib/finance";

describe("Financial math engine", () => {
  it("computes accurate monthly annuity for a personal loan", () => {
    const monthly = calculateMonthlyPayment(15000, 2.25, 48);
    expect(monthly).toBeCloseTo(327.06, 1);
  });

  it("handles zero interest cleanly", () => {
    const monthly = calculateMonthlyPayment(12000, 0, 24);
    expect(monthly).toBe(500);
  });

  it("produces an amortization schedule whose final balance is exactly zero", () => {
    const summary = calculateLoanSummary(250000, 1.65, 240);
    expect(summary.schedule).toHaveLength(240);
    const lastRow = summary.schedule[summary.schedule.length - 1];
    expect(lastRow?.remainingBalance).toBe(0);
    expect(summary.totalPayment).toBeGreaterThan(summary.principal);
    expect(summary.totalInterest).toBeGreaterThan(0);
  });

  it("defines valid bounds and keeps all rates between 1.2% and 3.0% for all 5 loan products", () => {
    for (const spec of Object.values(LOAN_PRODUCTS)) {
      expect(spec.minAmount).toBeLessThan(spec.maxAmount);
      expect(spec.defaultAmount).toBeGreaterThanOrEqual(spec.minAmount);
      expect(spec.defaultAmount).toBeLessThanOrEqual(spec.maxAmount);
      expect(spec.minMonths).toBeLessThan(spec.maxMonths);
      expect(spec.minAprPercent).toBeGreaterThanOrEqual(1.2);
      expect(spec.maxAprPercent).toBeLessThanOrEqual(3.0);
      expect(spec.annualRatePercent).toBeGreaterThanOrEqual(1.2);
      expect(spec.annualRatePercent).toBeLessThanOrEqual(3.0);
      expect(spec.minAprPercent).toBeLessThanOrEqual(spec.maxAprPercent);
    }
  });

  it("formats currency across supported locales", () => {
    expect(formatCurrency(15000, "fr")).toContain("€");
    expect(formatCurrency(15000, "en")).toContain("€");
    expect(formatCurrency(15000, "de")).toContain("€");
  });
});
