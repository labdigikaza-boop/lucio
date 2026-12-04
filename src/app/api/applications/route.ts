import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { LOAN_PRODUCTS, calculateMonthlyPayment } from "@/lib/finance";
import { checkRateLimit, loanApplicationSchema } from "@/lib/security";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`app:${ip}`, 8, 60_000);

  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMIT" },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const parsed = loanApplicationSchema.safeParse(body);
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

  // Honeypot triggered -> silently reject without forwarding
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
