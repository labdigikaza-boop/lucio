import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { parseSecureJsonBody } from "@/lib/api-guard";
import { deliverNotificationEmail } from "@/lib/mailer";
import { contactMessageSchema } from "@/lib/security";

export async function POST(request: NextRequest) {
  const guard = await parseSecureJsonBody(request, {
    rateLimitPrefix: "contact",
    maxRequests: 10,
  });
  if (!guard.ok) {
    return guard.response;
  }

  const parsed = contactMessageSchema.safeParse(guard.body);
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

  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json(
      { ok: false, code: "REJECTED" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const referenceId = `MSG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

  const delivery = await deliverNotificationEmail({
    subject: `[Lucio Loan Financial] Contact ${referenceId} — ${data.subject}`,
    replyTo: data.email,
    rows: [
      ["Référence", referenceId],
      ["Langue", data.locale.toUpperCase()],
      ["Nom complet", data.fullName],
      ["E-mail", data.email],
      ["Objet", data.subject],
      ["Message", data.message],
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
      mode: delivery.mode,
    },
    { status: 201 },
  );
}
