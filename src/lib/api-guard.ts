import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/security";

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const rawHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const host = rawHost?.split(",")[0]?.trim();
  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host.toLowerCase();
  } catch {
    return false;
  }
}

export async function parseSecureJsonBody(
  request: NextRequest,
  options: {
    rateLimitPrefix: string;
    maxRequests: number;
    maxBytes?: number;
  },
): Promise<
  | { ok: true; body: unknown }
  | { ok: false; response: NextResponse }
> {
  const { rateLimitPrefix, maxRequests, maxBytes = 16_384 } = options;

  if (!isSameOriginRequest(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "FORBIDDEN_ORIGIN" },
        { status: 403 },
      ),
    };
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`${rateLimitPrefix}:${ip}`, maxRequests, 60_000);
  if (!limit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "RATE_LIMIT" },
        { status: 429, headers: { "Retry-After": "60" } },
      ),
    };
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "UNSUPPORTED_MEDIA_TYPE" },
        { status: 415 },
      ),
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, code: "PAYLOAD_TOO_LARGE" },
          { status: 413 },
        ),
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "INVALID_BODY" },
        { status: 400 },
      ),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "PAYLOAD_TOO_LARGE" },
        { status: 413 },
      ),
    };
  }

  try {
    const body: unknown = JSON.parse(rawText);
    return { ok: true, body };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "INVALID_JSON" },
        { status: 400 },
      ),
    };
  }
}
