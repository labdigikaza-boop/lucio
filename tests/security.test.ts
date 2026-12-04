import { describe, expect, it, beforeEach } from "vitest";
import {
  checkRateLimit,
  contactMessageSchema,
  loanApplicationSchema,
  resetRateLimitStore,
  sanitizeText,
} from "@/lib/security";

describe("Security validation & rate limiting", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("sanitizes control characters and angle brackets", () => {
    expect(sanitizeText("  <script>Bonjour\u0007</script>  ")).toBe(
      "scriptBonjour /script",
    );
  });

  it("accepts a valid loan application payload", () => {
    const result = loanApplicationSchema.safeParse({
      locale: "fr",
      loanType: "personal",
      amount: 15000,
      months: 48,
      purpose: "Rénovation toiture",
      firstName: "Claire",
      lastName: "Martin",
      email: "claire.martin@example.org",
      phone: "+33 6 12 34 56 78",
      country: "France",
      employmentStatus: "employed",
      monthlyIncome: 3400,
      monthlyExpenses: 900,
      consentPrivacy: true,
      consentCreditNotice: true,
      website: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects applications missing mandatory credit consent or honeypot triggered", () => {
    const missingConsent = loanApplicationSchema.safeParse({
      locale: "fr",
      loanType: "personal",
      amount: 15000,
      months: 48,
      purpose: "Travaux",
      firstName: "Claire",
      lastName: "Martin",
      email: "claire@example.org",
      phone: "+33 6 12 34 56 78",
      country: "France",
      employmentStatus: "employed",
      monthlyIncome: 3400,
      monthlyExpenses: 900,
      consentPrivacy: true,
      consentCreditNotice: false,
    });
    expect(missingConsent.success).toBe(false);

    const botPayload = contactMessageSchema.safeParse({
      locale: "en",
      fullName: "Bot User",
      email: "bot@example.org",
      subject: "Offer",
      message: "Hello this is a test message",
      consentPrivacy: true,
      website: "https://spam.invalid",
    });
    expect(botPayload.success).toBe(false);
  });

  it("enforces sliding rate limit threshold", () => {
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit("test-ip", 3, 60_000).allowed).toBe(true);
    }
    expect(checkRateLimit("test-ip", 3, 60_000).allowed).toBe(false);
  });
});
