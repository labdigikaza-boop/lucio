import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { checkRateLimit, contactMessageSchema } from "@/lib/security";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 10, 60_000);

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

  const parsed = contactMessageSchema.safeParse(body);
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
