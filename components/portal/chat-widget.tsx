"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

interface QuotaInfo {
  lifetimeRemaining: number;
  dailyRemaining: number;
  dailyCap: number;
  totalLimit: number;
}

const CONV_KEY = "8kh_conversation_id";

function getConversationId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(CONV_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(CONV_KEY, id);
  }
  return id;
}

export function ChatWidget({ initialQuota }: { initialQuota: QuotaInfo }) {
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string>("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [quota, setQuota] = useState<QuotaInfo>(initialQuota);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setConversationId(getConversationId());
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function send() {
    const text = input.trim();
    if (!text || streaming || !conversationId) return;

    setError(null);
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg =
          typeof data?.error === "string"
            ? data.error
            : "Versturen mislukt.";
        setError(msg);
        // Drop the empty assistant bubble
        setMessages((m) => m.slice(0, -1));
        setStreaming(false);
        if (data?.quota) setQuota(data.quota);
        return;
      }

      if (!res.body) throw new Error("Geen stream-response.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", content: acc };
          return next;
        });
      }
      setQuota((q) => ({
        ...q,
        lifetimeRemaining: Math.max(0, q.lifetimeRemaining - 1),
        dailyRemaining: Math.max(0, q.dailyRemaining - 1),
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Onbekende fout.");
      setMessages((m) => m.slice(0, -1));
    }
    setStreaming(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const showSoftWarning = quota.dailyRemaining === 1 && quota.dailyCap > 1;

  return (
    <>
      {!open && (
        <button
          type="button"
          aria-label="Open chat"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 size-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition flex items-center justify-center"
        >
          <MessageCircle size={22} />
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Chatbot"
          className="fixed bottom-6 right-6 z-40 w-[min(420px,calc(100vw-2rem))] h-[min(620px,calc(100vh-3rem))] rounded-2xl border border-border bg-background shadow-2xl flex flex-col overflow-hidden"
        >
          <header className="px-5 py-3 border-b border-border flex items-center justify-between">
            <div>
              <p className="font-semibold tracking-tight">Chat met het handboek</p>
              <p className="text-xs text-muted-foreground">
                {quota.lifetimeRemaining} van {quota.totalLimit} vragen over
                {" · "}vandaag: {quota.dailyCap - quota.dailyRemaining}/{quota.dailyCap}
              </p>
            </div>
            <button
              type="button"
              aria-label="Sluit chat"
              onClick={() => setOpen(false)}
              className="p-2 text-muted-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-sm text-muted-foreground">
                <p>
                  Stel een vraag over een hoofdstuk, een tool, of je situatie.
                </p>
                <p className="mt-2">
                  Wat ik niet doe: juridisch of fiscaal advies. Daarvoor verwijs ik je naar een advocaat of fiscalist.
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "rounded-2xl px-4 py-3 max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-card border border-border",
                )}
              >
                {m.content || (
                  <span className="inline-flex gap-1">
                    <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse" />
                    <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:120ms]" />
                    <span className="size-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:240ms]" />
                  </span>
                )}
              </div>
            ))}
            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}
            {showSoftWarning && !error && (
              <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-xs text-foreground">
                Nog 1 vraag vandaag. Morgen weer {quota.dailyCap}.
              </div>
            )}
          </div>

          <div className="border-t border-border p-3">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Wat wil je weten?"
                rows={2}
                disabled={streaming || quota.lifetimeRemaining <= 0 || quota.dailyRemaining <= 0}
                className="flex-1 resize-none px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
              />
              <button
                type="button"
                onClick={send}
                disabled={
                  !input.trim() || streaming || quota.lifetimeRemaining <= 0 || quota.dailyRemaining <= 0
                }
                aria-label="Verstuur"
                className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Antwoorden uit het handboek. Geen juridisch/fiscaal advies.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
