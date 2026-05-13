import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getProfile } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { getAnthropic, CHATBOT_MODEL } from "@/lib/anthropic/client";
import { checkQuota } from "@/lib/chatbot/quota";
import { loadHandboekContext } from "@/lib/chatbot/context";
import { CHATBOT_SYSTEM_PROMPT } from "@/prompts/chatbot-system";

export const runtime = "nodejs";

const Body = z.object({
  conversationId: z.string().uuid(),
  message: z.string().min(1).max(2000),
});

export async function POST(req: NextRequest) {
  const ctx = await getProfile();
  if (!ctx) {
    return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const { conversationId, message } = parsed.data;

  const quota = checkQuota(ctx.profile);
  if (!quota.ok) {
    return NextResponse.json(
      {
        error:
          quota.reason === "daily_cap"
            ? `Je hebt vandaag al ${quota.dailyCap} vragen gesteld. Morgen kun je weer ${quota.dailyCap} vragen stellen.`
            : "Je lifetime quota is op. Je kunt een bundel vragen bijkopen om door te gaan.",
        reason: quota.reason,
        quota,
      },
      { status: 429 },
    );
  }

  const supabase = await createClient();

  // Load conversation history (last 20 messages)
  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("user_id", ctx.user.id)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(20);

  // Build messages for Claude
  const priorMessages = (history ?? []).map((h) => ({
    role: h.role as "user" | "assistant",
    content: h.content as string,
  }));
  const messages = [
    ...priorMessages,
    { role: "user" as const, content: message },
  ];

  // Save user message immediately
  await supabase.from("chat_messages").insert({
    user_id: ctx.user.id,
    conversation_id: conversationId,
    role: "user",
    content: message,
  });

  // Build system prompt with cached handboek context
  const handboekContext = await loadHandboekContext();
  const systemPrompt = CHATBOT_SYSTEM_PROMPT.replace(
    "[CHAPTER_CONTEXT_HIER]",
    handboekContext,
  );

  const anthropic = getAnthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let assistantText = "";
      try {
        const sdkStream = await anthropic.messages.stream({
          model: CHATBOT_MODEL,
          max_tokens: 1024,
          system: [
            {
              type: "text",
              text: systemPrompt,
              cache_control: { type: "ephemeral" },
            },
          ],
          messages,
        });

        for await (const event of sdkStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            const chunk = event.delta.text;
            assistantText += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
        }

        // Save assistant message + bump counters
        await supabase.from("chat_messages").insert({
          user_id: ctx.user.id,
          conversation_id: conversationId,
          role: "assistant",
          content: assistantText,
        });

        const today = new Date().toISOString().slice(0, 10);
        const dailyCount =
          ctx.profile.daily_chat_reset_date === today
            ? ctx.profile.daily_chat_count + 1
            : 1;
        await supabase
          .from("profiles")
          .update({
            chat_questions_used: ctx.profile.chat_questions_used + 1,
            daily_chat_count: dailyCount,
            daily_chat_reset_date: today,
          })
          .eq("id", ctx.user.id);

        controller.close();
      } catch (err) {
        const status = (err as { status?: number; statusCode?: number }).status
          ?? (err as { status?: number; statusCode?: number }).statusCode;
        const isRateLimit = status === 429;
        const isServerErr = typeof status === "number" && status >= 500;
        const friendly = isRateLimit
          ? "De chat is even druk. Probeer over een minuut opnieuw."
          : isServerErr
            ? "De AI is tijdelijk niet bereikbaar. Probeer het zo opnieuw."
            : "Er ging iets mis. Probeer het opnieuw of stuur Andre een mail.";
        console.error("[chat] stream error", {
          userId: ctx.user.id,
          conversationId,
          status,
          err: err instanceof Error ? err.message : String(err),
        });
        controller.enqueue(encoder.encode(`\n\n[${friendly}]`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
