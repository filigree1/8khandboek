"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe/server";
import { sendEmail } from "@/lib/resend/send";
import { welcomeEmail, passwordResetEmail } from "@/lib/resend/templates";
import { env } from "@/lib/env";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

const PW_MIN = 8;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/dashboard");

  if (!isValidEmail(email)) return { ok: false, error: "Vul een geldig emailadres in." };
  if (!password) return { ok: false, error: "Vul je wachtwoord in." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: "Email of wachtwoord klopt niet." };
  }
  redirect(next);
}

export async function signupAction(formData: FormData): Promise<ActionResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("full_name") || "").trim();
  const sessionId = String(formData.get("session_id") || "");

  if (!isValidEmail(email)) return { ok: false, error: "Vul een geldig emailadres in." };
  if (password.length < PW_MIN) {
    return { ok: false, error: `Wachtwoord moet minimaal ${PW_MIN} tekens hebben.` };
  }
  if (!sessionId) return { ok: false, error: "Aankoop-sessie ontbreekt." };

  // Validate Stripe session was actually paid and matches email.
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    return { ok: false, error: "Aankoop is nog niet voltooid." };
  }
  const stripeEmail = session.customer_details?.email || session.customer_email;
  if (stripeEmail && stripeEmail.toLowerCase() !== email) {
    return {
      ok: false,
      error: "Email komt niet overeen met de aankoop. Gebruik het emailadres dat je bij Stripe hebt opgegeven.",
    };
  }

  const productKey = session.metadata?.product_key;
  const tier: "basis" | "premium" =
    productKey === "tier_premium" ? "premium" : "basis";

  const supabase = await createClient();
  const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName || null },
    },
  });
  if (signUpErr || !signUpData.user) {
    return { ok: false, error: signUpErr?.message ?? "Account aanmaken mislukt." };
  }

  // Create profile row with tier + chat limits.
  const chatLimit = tier === "premium" ? 500 : 100;
  await supabase.from("profiles").insert({
    id: signUpData.user.id,
    email,
    full_name: fullName || null,
    tier,
    chat_questions_limit: chatLimit,
  });

  // Link purchase row to user (webhook may have created it without user_id).
  await supabase
    .from("purchases")
    .update({ user_id: signUpData.user.id })
    .eq("stripe_session_id", sessionId);

  // Send welcome email
  try {
    const mail = welcomeEmail({
      email,
      tier,
      loginUrl: `${env.NEXT_PUBLIC_APP_URL}/dashboard`,
    });
    await sendEmail({ to: email, ...mail });
  } catch {
    // Email is best-effort, account is created either way.
  }

  redirect("/onboarding");
}

export async function logoutAction(): Promise<ActionResult> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPasswordAction(
  formData: FormData,
): Promise<ActionResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { ok: false, error: "Vul een geldig emailadres in." };
  }

  const supabase = await createClient();
  const resetUrl = `${env.NEXT_PUBLIC_APP_URL}/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: resetUrl,
  });
  if (error) {
    return { ok: false, error: error.message };
  }

  // Optional: send our own branded email via Resend (Supabase also sends one)
  try {
    const mail = passwordResetEmail({ resetUrl });
    await sendEmail({ to: email, ...mail });
  } catch {
    /* ignore */
  }

  return { ok: true };
}

export async function resetPasswordAction(
  formData: FormData,
): Promise<ActionResult> {
  const password = String(formData.get("password") || "");
  if (password.length < PW_MIN) {
    return { ok: false, error: `Wachtwoord moet minimaal ${PW_MIN} tekens hebben.` };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { ok: false, error: error.message };
  }
  redirect("/dashboard");
}
