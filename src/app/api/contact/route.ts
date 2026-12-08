import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { parseSecureJsonBody } from "@/lib/api-guard";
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

  const referenceId = `MSG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      mode: "preview",
    },
    { status: 201 },
  );
}
