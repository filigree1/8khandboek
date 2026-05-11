"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { Container } from "./container";

type Pillar = {
  eyebrow: string;
  watermark: string;
  title: string;
  body: string;
  variant: "cream" | "dark" | "terracotta";
  height: string;
  align: "top" | "center" | "bottom";
};

const PILLARS: Pillar[] = [
  {
    eyebrow: "01 — Programma",
    watermark: "18",
    title: "18 hoofdstukken",
    body: "Elke fase van het proces. Van eerste signalen tot jaren na het faillissement. Eerlijk, persoonlijk, praktisch.",
    variant: "cream",
    height: "480px",
    align: "top",
  },
  {
    eyebrow: "02 — Tools",
    watermark: "3",
    title: "Interactieve tools",
    body: "Cashflow-projectie, schulden-prioritering, route-bepaling. Vul je situatie in, krijg jouw antwoord.",
    variant: "dark",
    height: "560px",
    align: "center",
  },
  {
    eyebrow: "03 — Chat",
    watermark: "AI",
    title: "AI-chatbot",
    body: "Directe antwoorden op je vragen. Getraind op het volledige handboek. 24/7 beschikbaar.",
    variant: "terracotta",
    height: "500px",
    align: "bottom",
  },
];

function variantStyles(v: Pillar["variant"]): {
  bg: string;
  text: string;
  muted: string;
  watermark: string;
  border: string;
} {
  switch (v) {
    case "cream":
      return {
        bg: "bg-[#F5EDE3]",
        text: "text-[#1A1A1F]",
        muted: "text-[#1A1A1F]/70",
        watermark: "text-[#1A1A1F]/10",
        border: "border-[#1A1A1F]/10",
      };
    case "dark":
      return {
        bg: "bg-[#1A1A1F]",
        text: "text-[#F5EDE3]",
        muted: "text-[#F5EDE3]/70",
        watermark: "text-[#C2410C]/35",
        border: "border-white/10",
      };
    case "terracotta":
      return {
        bg: "bg-[#A0392E]",
        text: "text-[#F5EDE3]",
        muted: "text-[#F5EDE3]/85",
        watermark: "text-[#F5EDE3]/15",
        border: "border-white/15",
      };
  }
}

export function PijlersSection() {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reduceMotion) return;
      if (!wrapperRef.current || !trackRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const track = trackRef.current;
      const cards = track.querySelectorAll<HTMLElement>("[data-pillar-card]");
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      if (isMobile) return; // simpler stacked on mobile

      const ctx = gsap.context(() => {
        // Compute exact translate distance based on layout
        const wrapper = wrapperRef.current!;

        // Background colour shifts cream → dark as user scrolls
        const bgTl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: "+=160%",
            scrub: 0.6,
          },
        });
        if (bgRef.current) {
          bgTl.to(bgRef.current, { backgroundColor: "#1A1A1F", ease: "none" });
        }

        // Horizontal track scrub with pin
        const totalScroll = track.scrollWidth - wrapper.clientWidth;
        const horizontalTween = gsap.to(track, {
          x: () => -totalScroll,
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: () => `+=${track.scrollWidth}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Cards stagger-fade as they enter the visible area
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.5, y: 30 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: "left right",
                end: "left center",
                scrub: 1,
              },
            },
          );
        });

        // Pin header at top during scroll
        if (headerRef.current) {
          gsap.fromTo(
            headerRef.current,
            { opacity: 1, y: 0 },
            {
              opacity: 0.3,
              y: -10,
              ease: "none",
              scrollTrigger: {
                trigger: wrapper,
                start: "top top",
                end: "+=40%",
                scrub: 0.4,
              },
            },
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
      className="relative w-full bg-[#F8F7F4] text-[#1A1A1F] overflow-hidden"
    >
      <div
        ref={bgRef}
        aria-hidden
        className="absolute inset-0 -z-10 bg-[#F8F7F4]"
      />

      <div ref={headerRef} className="pt-24 md:pt-32 pb-12 md:pb-16">
        <Container>
          <p className="text-eyebrow text-[#1A1A1F]/55 mb-4 mix-blend-difference text-white">
            Wat je krijgt
          </p>
          <h2 className="text-display text-4xl md:text-5xl lg:text-6xl max-w-3xl mix-blend-difference text-white">
            Eén programma. Drie pijlers. Eén systeem.
          </h2>
        </Container>
      </div>

      {/* Mobile: stacked */}
      <div className="md:hidden px-6 pb-24 space-y-6">
        {PILLARS.map((p) => (
          <PillarCard key={p.title} pillar={p} />
        ))}
      </div>

      {/* Desktop: horizontal scrubbed track */}
      <div className="hidden md:block">
        <div
          ref={trackRef}
          className="flex items-center gap-10 lg:gap-16 pb-24 pl-[8vw] pr-[8vw] will-change-transform"
          style={{ width: "max-content" }}
        >
          {PILLARS.map((p) => (
            <div key={p.title} data-pillar-card>
              <PillarCard pillar={p} />
            </div>
          ))}
          <div className="flex flex-col gap-4 max-w-md text-[#F5EDE3]/80">
            <p className="text-eyebrow text-[#F5EDE3]/50">Volgende</p>
            <p className="text-2xl text-[#F5EDE3]">
              Het verhaal achter het systeem →
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PillarCard({ pillar }: { pillar: Pillar }) {
  const s = variantStyles(pillar.variant);
  const align =
    pillar.align === "top"
      ? "self-start"
      : pillar.align === "bottom"
        ? "self-end"
        : "self-center";

  return (
    <article
      className={`relative shrink-0 w-[90vw] sm:w-[460px] md:w-[480px] lg:w-[560px] rounded-3xl border ${s.bg} ${s.text} ${s.border} ${align} overflow-hidden`}
      style={{ height: pillar.height }}
    >
      <span
        aria-hidden
        className={`absolute -bottom-12 -right-6 text-[18rem] leading-none font-bold tracking-tighter ${s.watermark} select-none pointer-events-none`}
      >
        {pillar.watermark}
      </span>
      <div className="relative z-10 h-full p-10 lg:p-14 flex flex-col">
        <p className={`text-eyebrow ${s.muted}`}>{pillar.eyebrow}</p>
        <h3 className="mt-auto text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight max-w-[14ch]">
          {pillar.title}
        </h3>
        <p className={`mt-6 text-base md:text-lg leading-relaxed max-w-[34ch] ${s.muted}`}>
          {pillar.body}
        </p>
      </div>
    </article>
  );
}
