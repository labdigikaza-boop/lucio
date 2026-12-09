function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export interface EmailPayload {
  subject: string;
  replyTo: string;
  rows: Array<[string, string]>;
}

export type DeliveryResult =
  | { ok: true; mode: "live" | "preview" }
  | { ok: false; status: 502 | 503; code: "DELIVERY_FAILED" | "DELIVERY_NOT_CONFIGURED" };

export async function deliverNotificationEmail(
  payload: EmailPayload,
): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient =
    process.env.MAIL_TO?.trim() || "contact@lucioloanfinanxial.com";
  const sender =
    process.env.MAIL_FROM?.trim() ||
    "Lucio Loan Financial <noreply@lucioloanfinanxial.com>";

  if (!apiKey) {
    if (process.env.VERCEL_ENV === "production") {
      return {
        ok: false,
        status: 503,
        code: "DELIVERY_NOT_CONFIGURED",
      };
    }
    return { ok: true, mode: "preview" };
  }

  const text = payload.rows
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");

  const htmlRows = payload.rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0b1f3a;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1e293b;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0b1f3a;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">${escapeHtml(payload.subject)}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${htmlRows}
      </table>
    </div>
  `.trim();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: payload.replyTo,
        subject: payload.subject,
        text,
        html,
      }),
    });

    if (!res.ok) {
      return { ok: false, status: 502, code: "DELIVERY_FAILED" };
    }

    return { ok: true, mode: "live" };
  } catch {
    return { ok: false, status: 502, code: "DELIVERY_FAILED" };
  }
}
