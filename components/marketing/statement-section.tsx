"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { Container } from "./container";

export function StatementSection() {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const signatureRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!wrapperRef.current) return;
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      if (reduceMotion || isMobile) {
        // Static reveal — no pinning on phones.
        gsap.to(signatureRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: 0.4,
          ease: "power2.out",
        });
        return;
      }
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        if (quoteRef.current) {
          tl.fromTo(
            quoteRef.current,
            { scale: 0.94, opacity: 0.6 },
            { scale: 1, opacity: 1, ease: "power2.out" },
            0,
          );
        }
        if (watermarkRef.current) {
          tl.fromTo(
            watermarkRef.current,
            { opacity: 0.02 },
            { opacity: 0.08, ease: "none" },
            0.3,
          );
        }
        if (signatureRef.current) {
          tl.fromTo(
            signatureRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, ease: "power2.out" },
            0.7,
          );
        }
      }, wrapperRef);

      return () => ctx.revert();
    },
    { dependencies: [reduceMotion], scope: wrapperRef },
  );

  return (
    <section
      ref={wrapperRef}
      className="relative w-full h-screen min-h-[680px] bg-[#0F0F14] text-[#F5EDE3] dark overflow-hidden flex items-center"
    >
      <div aria-hidden className="absolute inset-0 bg-grain opacity-50 mix-blend-overlay pointer-events-none" />
      <div aria-hidden className="absolute inset-0 bg-radial-amber-soft pointer-events-none" />

      <span
        ref={watermarkRef}
        aria-hidden
        className="absolute inset-0 flex items-center justify-center text-[28vw] md:text-[24vw] font-bold tracking-tighter text-white/[0.04] select-none pointer-events-none leading-none"
        style={reduceMotion ? undefined : { opacity: 0.04 }}
      >
        €0
      </span>

      <Container className="relative z-10 text-center">
        <p className="text-eyebrow text-[#F5EDE3]/55 mb-10">
          Zomer 2025 — Voorjaar 2026
        </p>
        <blockquote
          ref={quoteRef}
          className="text-statement text-5xl sm:text-6xl md:text-7xl lg:text-8xl mx-auto max-w-5xl"
        >
          <span className="block italic">"Het bedrijf was niet kapot."</span>
          <span className="block italic mt-4 md:mt-6 text-[#E8946A]">
            "De runway was op."
          </span>
        </blockquote>
        <p
          ref={signatureRef}
          className="mt-14 md:mt-20 text-lg text-[#F5EDE3]/60 tracking-wide"
          style={reduceMotion ? undefined : { opacity: 0 }}
        >
          — 15 april 2026
        </p>
      </Container>
    </section>
  );
}
