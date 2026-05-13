"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics/track";

type State = "idle" | "submitting" | "ok" | "error";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "submitting") return;
    if (!email.includes("@")) {
      setState("error");
      setMessage("Vul een geldig e-mailadres in.");
      return;
    }
    setState("submitting");
    setMessage(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      if (!res.ok) throw new Error("save_failed");
      track("Newsletter signup", { source: "footer" });
      setState("ok");
      setMessage("Je bent ingeschreven. Tot in de inbox.");
      setEmail("");
    } catch {
      setState("error");
      setMessage("Iets ging mis. Probeer het zo nog eens.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border bg-white/5 backdrop-blur-sm pl-5 pr-1.5 py-1.5 transition-colors",
          state === "error"
            ? "border-red-400/40"
            : "border-white/15 focus-within:border-[#E8946A]/60",
        )}
      >
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error" || state === "ok") {
              setState("idle");
              setMessage(null);
            }
          }}
          placeholder="je@voorbeeld.nl"
          aria-label="E-mailadres voor nieuwsbrief"
          className="flex-1 bg-transparent text-white placeholder:text-white/40 outline-none focus-visible:ring-2 focus-visible:ring-[#E8946A] focus-visible:ring-offset-0 rounded text-base py-2"
        />
        <button
          type="submit"
          disabled={state === "submitting"}
          aria-label="Inschrijven"
          className={cn(
            "shrink-0 inline-flex items-center justify-center h-10 w-10 rounded-full transition",
            state === "ok"
              ? "bg-[#E8946A] text-[#1A1A1F]"
              : "bg-[#C2410C] text-white hover:bg-[#A8370A]",
            state === "submitting" && "opacity-60 cursor-wait",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {state === "ok" ? (
              <motion.span
                key="check"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Check size={18} />
              </motion.span>
            ) : (
              <motion.span
                key="arrow"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ArrowRight size={18} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
      <AnimatePresence>
        {message && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "mt-3 text-sm",
              state === "ok" ? "text-[#E8946A]" : "text-red-300/90",
            )}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
