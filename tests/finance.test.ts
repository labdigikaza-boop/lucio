import { describe, expect, it } from "vitest";
import {
  LOAN_PRODUCTS,
  calculateLoanSummary,
  calculateMonthlyPayment,
  formatCurrency,
} from "@/lib/finance";

describe("Financial math engine", () => {
  it("computes accurate monthly annuity for a personal loan", () => {
    const monthly = calculateMonthlyPayment(15000, 4.9, 48);
    expect(monthly).toBeCloseTo(344.76, 1);
  });

  it("handles zero interest cleanly", () => {
    const monthly = calculateMonthlyPayment(12000, 0, 24);
    expect(monthly).toBe(500);
  });

  it("produces an amortization schedule whose final balance is exactly zero", () => {
    const summary = calculateLoanSummary(250000, 3.45, 240);
    expect(summary.schedule).toHaveLength(240);
    const lastRow = summary.schedule[summary.schedule.length - 1];
    expect(lastRow?.remainingBalance).toBe(0);
    expect(summary.totalPayment).toBeGreaterThan(summary.principal);
    expect(summary.totalInterest).toBeGreaterThan(0);
  });

  it("defines valid bounds for all 5 loan products", () => {
    for (const spec of Object.values(LOAN_PRODUCTS)) {
      expect(spec.minAmount).toBeLessThan(spec.maxAmount);
      expect(spec.defaultAmount).toBeGreaterThanOrEqual(spec.minAmount);
      expect(spec.defaultAmount).toBeLessThanOrEqual(spec.maxAmount);
      expect(spec.minMonths).toBeLessThan(spec.maxMonths);
      expect(spec.minAprPercent).toBeLessThanOrEqual(spec.maxAprPercent);
    }
  });

  it("formats currency across supported locales", () => {
    expect(formatCurrency(15000, "fr")).toContain("€");
    expect(formatCurrency(15000, "en")).toContain("€");
    expect(formatCurrency(15000, "de")).toContain("€");
  });
});
