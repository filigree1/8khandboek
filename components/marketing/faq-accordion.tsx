"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { FAQS, type FaqItem } from "@/content/faq";

export function FaqAccordion({
  items = FAQS,
  className,
}: {
  items?: FaqItem[];
  className?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item, i) => {
        const open = openIndex === i;
        const alternate = i % 2 === 1;
        return (
          <li
            key={item.q}
            className={cn(
              "relative rounded-2xl border transition-colors overflow-hidden",
              open
                ? "border-[#C2410C]/30 bg-[#F5EDE3]"
                : alternate
                  ? "border-[#1A1A1F]/10 bg-[#F5EDE3]/60 hover:bg-[#F5EDE3]"
                  : "border-[#1A1A1F]/10 bg-white hover:bg-[#F5EDE3]/40",
            )}
          >
            {open && (
              <span
                aria-hidden
                className="absolute left-0 top-4 bottom-4 w-[3px] bg-[#C2410C] rounded-r-full"
              />
            )}
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : i)}
              aria-expanded={open}
              className="w-full flex items-start justify-between gap-6 px-6 md:px-8 py-6 text-left"
            >
              <span
                className={cn(
                  "text-lg md:text-xl font-medium tracking-tight transition-colors",
                  open ? "text-[#C2410C]" : "text-[#1A1A1F] group-hover:text-[#C2410C]",
                )}
              >
                {item.q}
              </span>
              <span
                className={cn(
                  "shrink-0 mt-1 transition-colors",
                  open ? "text-[#C2410C]" : "text-[#1A1A1F]/55",
                )}
              >
                {open ? <Minus size={20} /> : <Plus size={20} />}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 md:px-8 pb-7 pr-12 text-base md:text-lg text-[#1A1A1F]/75 leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
