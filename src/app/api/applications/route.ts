import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { LOAN_PRODUCTS, calculateMonthlyPayment } from "@/lib/finance";
import { parseSecureJsonBody } from "@/lib/api-guard";
import { deliverNotificationEmail } from "@/lib/mailer";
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

  const data = parsed.data;
  const spec = LOAN_PRODUCTS[data.loanType];
  const annualRate = Math.min(3.0, spec.annualRatePercent);
  const estimatedMonthlyPayment = calculateMonthlyPayment(
    data.amount,
    annualRate,
    data.months,
  );

  const referenceId = `LLF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

  const delivery = await deliverNotificationEmail({
    subject: `[Lucio Loan Financial] Nouvelle demande ${referenceId}`,
    replyTo: data.email,
    rows: [
      ["Référence", referenceId],
      ["Langue", data.locale.toUpperCase()],
      ["Catégorie", data.loanType],
      ["Montant (€)", String(data.amount)],
      ["Durée (mois)", String(data.months)],
      ["Mensualité indicative (€)", String(estimatedMonthlyPayment)],
      ["Prénom", data.firstName],
      ["Nom", data.lastName],
      ["E-mail", data.email],
      ["Téléphone", data.phone],
      ["Revenu mensuel net (€)", String(data.monthlyIncome)],
      ["Message court", data.shortMessage || "—"],
    ],
  });

  if (!delivery.ok) {
    return NextResponse.json(
      { ok: false, code: delivery.code },
      { status: delivery.status },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      estimatedMonthlyPayment,
      mode: delivery.mode,
    },
    { status: 201 },
  );
}
