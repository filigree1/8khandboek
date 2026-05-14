import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { sendEmail } from "@/lib/resend/send";
import { accountDeletedEmail } from "@/lib/resend/templates";

export const runtime = "nodejs";

/**
 * AVG/GDPR Right-to-erasure (Art. 17).
 *
 * Auth-protected. Verwijdert alle PII voor de ingelogde user, dan de
 * auth-row zelf. Geen confirmation-email — user is al ingelogd dus we
 * vertrouwen op de actieve session als bewijs van consent.
 *
 * purchases-rows worden bewaard als financiele administratie (boekhoud-
 * plicht 7 jaar) maar met user_id op null gezet zodat ze niet meer
 * naar de persoon herleidbaar zijn.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  const admin = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      cookies: { getAll: () => [], setAll: () => {} },
    },
  );

  const userId = user.id;
  const steps: { table: string; error: string | null }[] = [];

  async function wipe(table: string, column = "user_id") {
    const { error } = await admin.from(table).delete().eq(column, userId);
    steps.push({ table, error: error?.message ?? null });
  }

  await wipe("chat_messages");
  await wipe("chapter_progress");
  await wipe("questionnaire_responses");
  await wipe("tool_results");
  await wipe("sparring_bookings");

  // Purchases: keep row for accounting, scrub user_id.
  const { error: purchaseErr } = await admin
    .from("purchases")
    .update({ user_id: null })
    .eq("user_id", userId);
  steps.push({ table: "purchases(scrub)", error: purchaseErr?.message ?? null });

  // Tool-feedback: keep anonymous rating + comment for product insight,
  // scrub the PII (user_id + contact_email). Must run before the profiles
  // wipe — the FK is `on delete set null` for user_id, but contact_email
  // would otherwise survive as identifiable data.
  const { error: feedbackErr } = await admin
    .from("tool_feedback")
    .update({ user_id: null, contact_email: null })
    .eq("user_id", userId);
  steps.push({
    table: "tool_feedback(scrub)",
    error: feedbackErr?.message ?? null,
  });

  await wipe("profiles", "id");

  const { error: authErr } = await admin.auth.admin.deleteUser(userId);
  steps.push({ table: "auth.users", error: authErr?.message ?? null });

  const failed = steps.filter((s) => s.error);
  if (failed.length) {
    console.error("[account.delete] partial failure", { userId, failed });
    return NextResponse.json(
      { ok: false, failed: failed.map((s) => s.table) },
      { status: 500 },
    );
  }

  // Bevestigingsmail (best-effort — de verwijdering is al geslaagd, een
  // mislukte mail mag de 200 niet blokkeren). Bewust ná de wipes en vóór
  // signOut; user.email hebben we nog in scope.
  if (user.email) {
    try {
      const mail = accountDeletedEmail({ email: user.email });
      await sendEmail({ to: user.email, ...mail });
    } catch (err) {
      console.error("[account.delete] confirmation email failed", {
        userId,
        err: err instanceof Error ? err.message : String(err),
      });
    }
  }

  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
