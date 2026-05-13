import { getResend } from "./client";
import { env } from "@/lib/env";

const RETRY_DELAYS_MS = [200, 600, 1500];

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const resend = getResend();
  const payload = { from: env.EMAIL_FROM, to, subject, html, text };

  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      const res = await resend.emails.send(payload);
      // Resend returns { data, error } — `error` is set on validation/4xx
      // failures that we should NOT retry.
      if (res.error) {
        const status = (res.error as { statusCode?: number }).statusCode ?? 0;
        if (status >= 400 && status < 500) {
          throw res.error;
        }
        lastError = res.error;
      } else {
        return res;
      }
    } catch (err) {
      lastError = err;
      // Hard 4xx — bail without retry.
      const status = (err as { statusCode?: number }).statusCode ?? 0;
      if (status >= 400 && status < 500) throw err;
    }
    if (attempt < RETRY_DELAYS_MS.length) {
      await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
    }
  }
  throw lastError ?? new Error("sendEmail failed without error detail");
}
