"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import { Container } from "./container";

type Point = {
  year: string;
  metric: string;
  title: string;
  body: string;
  y: number; // SVG vertical position 0-100
};

const POINTS: Point[] = [
  {
    year: "2020",
    metric: "€0",
    title: "Holoconnects opgericht",
    body: "Pivot van herinneringen-tool naar hospitality-receptionist. Eerste klanten.",
    y: 60,
  },
  {
    year: "2023",
    metric: "€950K",
    title: "Doorbraak",
    body: "Omzet vertienvoudigd in twee jaar. 25 medewerkers.",
    y: 30,
  },
  {
    year: "Mei 2025",
    metric: "€5M",
    title: "De top",
    body: "Waardering €5M. €2 miljoen financiering 99% rond. Bijna een miljard impressies aan media-waarde.",
    y: 10,
  },
  {
    year: "Sept 2025",
    metric: "€0",
    title: "De klap",
    body: "Financiering klapt. Belastingdienst in due diligence.",
    y: 65,
  },
  {
    year: "15 april 2026",
    metric: "6 jaar",
    title: "Faillissement",
    body: "Failliet aangevraagd. Het hoofdstuk is dicht.",
    y: 92,
  },
];

export function TijdslijnSection() {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      if (reduceMotion) return;
      if (!wrapperRef.current || !trackRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      if (isMobile) return;

      const ctx = gsap.context(() => {
        const wrapper = wrapperRef.current!;
        const track = trackRef.current!;
        const totalScroll = track.scrollWidth - wrapper.clientWidth;

        const tl = gsap.timeline({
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

        tl.to(track, { x: () => -totalScroll, ease: "none" }, 0);
        if (pathRef.current) {
          tl.fromTo(pathRef.current, { strokeDashoffset: 2400 }, { strokeDashoffset: 0, ease: "none" }, 0);
        }
      }, wrapperRef);

      return () => ctx.revert();
    },
    { dependencies: [reduceMotion], scope: wrapperRef },
  );

  return (
    <section
      ref={wrapperRef}
      className="relative w-full bg-[#0F0F14] text-[#F5EDE3] dark overflow-hidden"
    >
      <div aria-hidden className="absolute inset-0 bg-grid-soft opacity-50 pointer-events-none" />

      <div className="pt-24 md:pt-32 pb-10">
        <Container>
          <p className="text-eyebrow text-[#F5EDE3]/55 mb-4">De reis</p>
          <h2 className="text-display text-4xl md:text-5xl lg:text-6xl max-w-3xl">
            Zes jaar bouwen. Zeven maanden vallen.
          </h2>
        </Container>
      </div>

      {/* Mobile: vertical timeline */}
      <div className="md:hidden relative px-6 pb-20">
        <div className="absolute left-9 top-4 bottom-10 w-[2px] bg-gradient-to-b from-[#C2410C]/60 to-[#C2410C]/10" />
        <ol className="space-y-12">
          {POINTS.map((p) => (
            <li key={p.year} className="relative pl-16">
              <span className="absolute left-[28px] top-3 h-3 w-3 rounded-full bg-[#C2410C] shadow-[0_0_24px_rgba(194,65,12,0.6)]" />
              <p className="text-eyebrow text-[#F5EDE3]/50">{p.year}</p>
              <p className="mt-2 text-4xl font-bold tracking-tighter text-[#E8946A]">
                {p.metric}
              </p>
              <p className="mt-2 text-xl font-medium">{p.title}</p>
              <p className="mt-2 text-sm text-[#F5EDE3]/65 leading-relaxed">
                {p.body}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Desktop: pinned horizontal scrub */}
      <div className="hidden md:block relative" style={{ height: "80vh" }}>
        {/* SVG path behind the cards */}
        <svg
          aria-hidden
          viewBox="0 0 2400 600"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        >
          <defs>
            <linearGradient id="tlLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C2410C" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#E8946A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#C2410C" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            d="M 80 360 C 380 360, 540 280, 720 200 S 1020 80, 1240 80 C 1380 80, 1440 200, 1560 380 C 1680 540, 1800 540, 2320 540"
            fill="none"
            stroke="url(#tlLine)"
            strokeWidth="2"
            strokeDasharray="2400"
            strokeDashoffset={reduceMotion ? "0" : "2400"}
          />
        </svg>

        <div
          ref={trackRef}
          className="relative z-10 flex items-stretch pl-[10vw] pr-[12vw] will-change-transform"
          style={{ width: "max-content", height: "100%" }}
        >
          {POINTS.map((p, i) => (
            <TimelinePoint key={p.year} point={p} index={i} />
          ))}
          <div className="shrink-0 w-[420px] flex items-center pl-16">
            <Link
              href="/verhaal"
              className="group inline-flex flex-col gap-2 rounded-3xl border border-white/15 px-8 py-8 hover:border-[#E8946A]/60 transition-colors"
            >
              <span className="text-eyebrow text-[#F5EDE3]/55">Het hele verhaal</span>
              <span className="text-2xl font-medium">
                Lees mijn complete verhaal
                <span aria-hidden className="ml-2 inline-block transition-transform group-hover:translate-x-1">→</span>
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div className="md:hidden pb-24 px-6">
        <Link
          href="/verhaal"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-base hover:bg-white/5"
        >
          Lees mijn complete verhaal <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}

function TimelinePoint({ point, index }: { point: Point; index: number }) {
  return (
    <div
      className="shrink-0 w-[440px] lg:w-[520px] px-6 lg:px-10 flex flex-col"
      style={{ justifyContent: point.y < 50 ? "flex-start" : "flex-end" }}
    >
      <div
        className="relative"
        style={{ marginTop: point.y < 50 ? "8vh" : "auto", marginBottom: point.y >= 50 ? "8vh" : "auto" }}
      >
        <p className="text-eyebrow text-[#F5EDE3]/50">
          {String(index + 1).padStart(2, "0")} — {point.year}
        </p>
        <p className="mt-3 text-6xl lg:text-7xl font-bold tracking-tighter text-[#E8946A] leading-none">
          {point.metric}
        </p>
        <p className="mt-5 text-2xl font-medium tracking-tight">{point.title}</p>
        <p className="mt-3 max-w-[34ch] text-base text-[#F5EDE3]/65 leading-relaxed">
          {point.body}
        </p>
        <span
          aria-hidden
          className="absolute -left-3 top-[88px] h-3 w-3 rounded-full bg-[#E8946A] shadow-[0_0_24px_rgba(232,148,106,0.7)]"
        />
      </div>
    </div>
  );
}
