"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { TIERS, COMPARISON_PRICE } from "@/lib/config";
import { CheckoutButton } from "./checkout-button";

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PricingCards() {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  return (
    <div ref={ref} className="relative">
      {/* Verbindende 10x badge */}
      <div className="hidden md:flex absolute inset-y-0 left-1/2 -translate-x-1/2 items-center pointer-events-none z-10">
        <motion.span
          initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
          animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.7, delay: 0.4, ease }}
          className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[#C2410C] text-[#F5EDE3] text-sm font-bold tracking-tight shadow-[0_8px_30px_rgba(194,65,12,0.35)]"
        >
          10×
        </motion.span>
      </div>

      <div className="grid md:grid-cols-2 gap-6 md:gap-10">
        {/* Basis */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: 0.85, ease }}
          className="relative h-full rounded-3xl border border-[#1A1A1F]/10 bg-white p-10 md:p-12 flex flex-col"
        >
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-eyebrow text-[#1A1A1F]/55 mb-3">Basis</p>
              <h3 className="text-3xl md:text-4xl font-semibold tracking-tight">
                {TIERS.basis.name}
              </h3>
            </div>
            <span className="text-4xl md:text-5xl font-bold tracking-tighter">
              {TIERS.basis.priceDisplay}
            </span>
          </div>
          <p className="mt-4 text-sm text-[#1A1A1F]/60">
            Eenmalige aankoop. Levenslange toegang.
          </p>
          <ul className="mt-10 space-y-4 text-base">
            {TIERS.basis.features.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="shrink-0 mt-1 text-[#1A1A1F]/60" size={16} />
                <span className="text-[#1A1A1F]/85">{f}</span>
              </li>
            ))}
          </ul>
          <div className="mt-12" data-cursor="cta">
            <CheckoutButton productKey="tier_basis" variant="dark">
              Toegang krijgen
            </CheckoutButton>
          </div>
        </motion.article>

        {/* Premium */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: 0.85, delay: 0.18, ease }}
          className="relative h-full rounded-3xl bg-[#1A1A1F] text-[#F5EDE3] p-10 md:p-12 flex flex-col shadow-amber-inner md:scale-[1.03]"
        >
          <span className="absolute top-6 right-6 text-eyebrow px-3 py-1.5 rounded-full bg-[#C2410C]/15 text-[#E8946A] border border-[#C2410C]/30">
            Aanrader
          </span>
          <div className="flex items-baseline justify-between pr-20">
            <div>
              <p className="text-eyebrow text-[#F5EDE3]/55 mb-3">Premium</p>
              <h3 className="text-3xl md:text-4xl font-semibold tracking-tight">
                {TIERS.premium.name}
              </h3>
            </div>
            <span className="text-4xl md:text-5xl font-bold tracking-tighter text-[#E8946A]">
              {TIERS.premium.priceDisplay}
            </span>
          </div>
          <p className="mt-4 text-sm text-[#F5EDE3]/60">
            10× goedkoper dan een gespecialiseerd traject ({COMPARISON_PRICE}).
            Plus persoonlijke sparring.
          </p>
          <ul className="mt-10 space-y-4 text-base">
            {TIERS.premium.features.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="shrink-0 mt-1 text-[#E8946A]" size={16} />
                <span className="text-[#F5EDE3]/90">{f}</span>
              </li>
            ))}
          </ul>

          {/* Trust-element: 60 min met Andre */}
          <div className="mt-10 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Image
              src="/andre.jpg"
              alt="Andre Smith"
              width={96}
              height={96}
              sizes="48px"
              className="h-12 w-12 rounded-full object-cover ring-1 ring-[#E8946A]/40"
            />
            <div className="text-sm leading-snug">
              <p className="text-[#F5EDE3] font-medium">
                60 minuten met Andre
              </p>
              <p className="text-[#F5EDE3]/60">
                Persoonlijke sparring via videocall
              </p>
            </div>
          </div>

          <div className="mt-8" data-cursor="cta">
            <CheckoutButton productKey="tier_premium" variant="primary">
              Premium toegang
            </CheckoutButton>
          </div>
        </motion.article>
      </div>
    </div>
  );
}
