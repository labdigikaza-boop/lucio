import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import {
  checkRateLimit,
  contactMessageSchema,
  loanApplicationSchema,
  resetRateLimitStore,
  sanitizeText,
} from "@/lib/security";
import { deliverNotificationEmail } from "@/lib/mailer";

describe("Security validation & rate limiting", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("sanitizes control characters and angle brackets", () => {
    expect(sanitizeText("  <script>Bonjour\u0007</script>  ")).toBe(
      "scriptBonjour /script",
    );
  });

  it("accepts a streamlined 2-step loan application payload with any positive amount", () => {
    const result = loanApplicationSchema.safeParse({
      locale: "da",
      loanType: "personal",
      amount: 350,
      months: 48,
      firstName: "Claire",
      lastName: "Martin",
      email: "claire.martin@example.org",
      phone: "+33 6 12 34 56 78",
      monthlyIncome: 3400,
      shortMessage: "Disponible en fin de journée pour échanger.",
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

describe("Notification email delivery", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  it("sends email to contact@lucioloanfinanxial.com when RESEND_API_KEY is configured", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.MAIL_TO;

    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await deliverNotificationEmail({
      subject: "Test Demande",
      replyTo: "client@example.org",
      rows: [["Nom", "<Claire>"]],
    });

    expect(result).toEqual({ ok: true, mode: "live" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsed = JSON.parse(String(init.body)) as {
      to: string[];
      html: string;
      reply_to: string;
    };
    expect(parsed.to).toEqual(["contact@lucioloanfinanxial.com"]);
    expect(parsed.reply_to).toBe("client@example.org");
    expect(parsed.html).toContain("&lt;Claire&gt;");
  });

  it("fails closed in Vercel production when RESEND_API_KEY is missing", async () => {
    delete process.env.RESEND_API_KEY;
    process.env.VERCEL_ENV = "production";

    const result = await deliverNotificationEmail({
      subject: "Test",
      replyTo: "client@example.org",
      rows: [["Nom", "Claire"]],
    });

    expect(result).toEqual({
      ok: false,
      status: 503,
      code: "DELIVERY_NOT_CONFIGURED",
    });
  });
});
