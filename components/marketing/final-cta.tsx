"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { TIERS } from "@/lib/config";
import { Container } from "./container";

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function FinalCta() {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });

  return (
    <section
      ref={ref}
      className="relative w-full bg-[#0F0F14] text-[#F5EDE3] dark overflow-hidden flex items-center"
      style={{ minHeight: "100vh" }}
    >
      <div aria-hidden className="absolute inset-0 bg-grain opacity-50 mix-blend-overlay pointer-events-none" />
      <div aria-hidden className="absolute inset-0 bg-radial-amber pointer-events-none" />

      <Container className="relative z-10 py-24 md:py-32">
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7, ease }}
          className="text-eyebrow text-[#F5EDE3]/55"
        >
          Begin
        </motion.p>

        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.95, delay: 0.1, ease }}
          className="mt-8 text-statement text-6xl md:text-7xl lg:text-8xl max-w-5xl"
        >
          Begin vandaag. <br />
          <span className="text-[#E8946A]">Het wachten is voorbij.</span>
        </motion.h2>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.85, delay: 0.3, ease }}
          className="mt-14 flex flex-wrap items-center gap-6"
        >
          <Link
            href="/pricing"
            data-cursor="cta"
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#C2410C] text-[#F5EDE3] font-medium text-lg hover:bg-[#A8370A] transition-colors shadow-[0_20px_60px_-20px_rgba(194,65,12,0.7)]"
          >
            Toegang voor {TIERS.basis.priceDisplay}
            <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/pricing"
            className="group text-[#F5EDE3]/70 hover:text-[#E8946A] underline-offset-4 hover:underline transition-colors"
          >
            Of bekijk Premium voor {TIERS.premium.priceDisplay}
            <span aria-hidden className="inline-block ml-1 transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </motion.div>
      </Container>
    </section>
  );
}
