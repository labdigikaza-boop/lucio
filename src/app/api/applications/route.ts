import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { LOAN_PRODUCTS, calculateMonthlyPayment } from "@/lib/finance";
import { parseSecureJsonBody } from "@/lib/api-guard";
import { loanApplicationSchema } from "@/lib/security";

export async function POST(request: NextRequest) {
  const guard = await parseSecureJsonBody(request, {
    rateLimitPrefix: "app",
    maxRequests: 8,
  });
  if (!guard.ok) {
    return guard.response;
  }

  const parsed = loanApplicationSchema.safeParse(guard.body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        issues: parsed.error.issues.map((issue) => issue.path.join(".")),
      },
      { status: 400 },
    );
  }

  // Honeypot triggered -> reject without forwarding
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json(
      { ok: false, code: "REJECTED" },
      { status: 400 },
    );
  }

  const spec = LOAN_PRODUCTS[parsed.data.loanType];
  const estimatedMonthlyPayment = calculateMonthlyPayment(
    parsed.data.amount,
    spec.annualRatePercent,
    parsed.data.months,
  );

  const referenceId = `LLF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      estimatedMonthlyPayment,
      mode: "preview",
    },
    { status: 201 },
  );
}
