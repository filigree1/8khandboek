import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/resend/send";
import { newsletterWelcomeEmail } from "@/lib/resend/templates";

const SubscribeSchema = z.object({
  email: z.string().email().max(254),
  source: z.string().max(40).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const parsed = SubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  const source = parsed.data.source ?? "footer";

  const supabase = await createClient();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert({ email, source });

  const isDuplicate = !!error?.message?.toLowerCase().includes("duplicate");
  if (error && !isDuplicate) {
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  // Best-effort welcome email — only on first signup, never blocks the response.
  if (!isDuplicate) {
    try {
      const { subject, html, text } = newsletterWelcomeEmail({ email });
      await sendEmail({ to: email, subject, html, text });
    } catch (err) {
      console.error("[newsletter] welcome email failed", err);
    }
  }

  return NextResponse.json({ ok: true, duplicate: isDuplicate });
}
