import { z } from "zod";

export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim();
}

const LOCALE_ENUM = z.enum([
  "fr",
  "en",
  "es",
  "de",
  "it",
  "pt",
  "nl",
  "da",
  "sv",
]);

export const loanApplicationSchema = z.object({
  locale: LOCALE_ENUM,
  loanType: z.enum([
    "personal",
    "mortgage",
    "business",
    "consolidation",
    "equipment",
  ]),
  amount: z.coerce.number().min(2000).max(1500000),
  months: z.coerce.number().int().min(12).max(300),
  purpose: z.string().trim().max(200).transform(sanitizeText).optional(),
  firstName: z.string().trim().min(2).max(80).transform(sanitizeText),
  lastName: z.string().trim().min(2).max(80).transform(sanitizeText),
  email: z.string().trim().email().max(120),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .regex(/^[+\d\s().-]+$/)
    .transform(sanitizeText),
  country: z.string().trim().max(80).transform(sanitizeText).optional(),
  employmentStatus: z
    .enum(["employed", "self_employed", "executive", "retired", "other"])
    .optional(),
  monthlyIncome: z.coerce.number().min(500).max(500000),
  monthlyExpenses: z.coerce.number().min(0).max(500000).optional(),
  shortMessage: z.string().trim().max(500).transform(sanitizeText).optional(),
  consentPrivacy: z.literal(true),
  consentCreditNotice: z.literal(true),
  website: z.string().max(0).optional(), // honeypot
});

export type LoanApplicationInput = z.infer<typeof loanApplicationSchema>;

export const contactMessageSchema = z.object({
  locale: LOCALE_ENUM,
  fullName: z.string().trim().min(2).max(100).transform(sanitizeText),
  email: z.string().trim().email().max(120),
  subject: z.string().trim().min(3).max(150).transform(sanitizeText),
  message: z.string().trim().min(10).max(2000).transform(sanitizeText),
  consentPrivacy: z.literal(true),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_LIMIT_BUCKETS = 5000;
const rateLimitStore = new Map<string, RateLimitBucket>();

function pruneExpiredBuckets(now: number): void {
  for (const [bucketKey, bucket] of rateLimitStore.entries()) {
    if (bucket.resetAt <= now) {
      rateLimitStore.delete(bucketKey);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000,
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    if (rateLimitStore.size >= MAX_RATE_LIMIT_BUCKETS) {
      pruneExpiredBuckets(now);
      if (rateLimitStore.size >= MAX_RATE_LIMIT_BUCKETS) {
        const oldestKey = rateLimitStore.keys().next().value;
        if (oldestKey) rateLimitStore.delete(oldestKey);
      }
    }
    const next: RateLimitBucket = { count: 1, resetAt: now + windowMs };
    rateLimitStore.set(key, next);
    return { allowed: true, remaining: maxRequests - 1, resetAt: next.resetAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAt: existing.resetAt,
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
