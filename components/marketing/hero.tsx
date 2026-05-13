"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ADVIESGESPREK_PRICE } from "@/lib/config";
import { Container } from "./container";
import { HeroBackground } from "./hero-background";

const lines = [
  "Een jaar geleden:",
  "€5 miljoen waardering,",
  "€2 miljoen financiering 99% rond.",
];

export function Hero() {
  const reduceMotion = useReducedMotion();
  const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinTargetRef = useRef<HTMLDivElement>(null);
  const subheadRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  // Pin the hero and progress its inner content with scroll-scrub.
  useGSAP(
    () => {
      if (!wrapperRef.current || !pinTargetRef.current) return;
      const isMobile = window.matchMedia("(max-width: 767px)").matches;

      // On phones (and reduced-motion users) we don't pin — just reveal the
      // sub-head + CTAs after the page-load timeline has finished.
      if (reduceMotion || isMobile) {
        gsap.to([subheadRef.current, ctaRef.current], {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: 1.8,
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
            pin: pinTargetRef.current,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        // Gradient drifts toward bottom-right as user scrolls
        if (gradientRef.current) {
          tl.to(
            gradientRef.current,
            {
              backgroundPosition: "75% 80%",
              ease: "none",
            },
            0,
          );
        }

        // Sub-head reveals around mid-scroll
        if (subheadRef.current) {
          tl.fromTo(
            subheadRef.current,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, ease: "power2.out" },
            0.4,
          );
        }

        // CTAs appear near end
        if (ctaRef.current) {
          tl.fromTo(
            ctaRef.current,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, ease: "power2.out" },
            0.7,
          );
        }

        // Scroll-hint fades out as user starts scrolling
        if (scrollHintRef.current) {
          tl.to(
            scrollHintRef.current,
            { opacity: 0, ease: "none" },
            0,
          );
        }
      }, wrapperRef);

      return () => ctx.revert();
    },
    { dependencies: [reduceMotion], scope: wrapperRef },
  );

  // For reduced motion users — show sub-head + CTAs from frame 1.
  const scroll = useScroll();
  const heroOpacity = useTransform(scroll.scrollYProgress, [0, 0.05], [1, 1]);

  return (
    <div
      ref={wrapperRef}
      data-theme="dark"
      className="relative h-auto md:h-[220vh]"
    >
      <motion.section
        ref={pinTargetRef}
        style={{ opacity: heroOpacity }}
        data-theme="dark"
        className="relative min-h-screen w-full overflow-hidden bg-[#0F0F14] text-[#F5EDE3] dark flex items-center pt-28 pb-20 md:pt-24 md:pb-16"
      >
        <div
          ref={gradientRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-radial-amber"
          style={{ backgroundPosition: "50% 45%", backgroundSize: "180% 180%" }}
        />
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-grain opacity-60 mix-blend-overlay" />
        <HeroBackground />

        <Container className="relative z-10">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="text-eyebrow text-white/55 mb-8"
          >
            Het €8K Handboek
          </motion.p>

          <h1 className="text-hero text-5xl sm:text-6xl md:text-7xl lg:text-8xl max-w-5xl">
            {lines.map((line, i) => (
              <motion.span
                key={line}
                initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.85,
                  delay: 0.2 + i * 0.25,
                  ease,
                }}
                className="block"
              >
                {line}
              </motion.span>
            ))}

            <motion.span
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 22 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.1, ease }}
              className="block mt-6 md:mt-10 text-[#E8946A]"
            >
              Vandaag: failliet.
            </motion.span>

            <motion.span
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.5, ease }}
              className="block mt-6 md:mt-10"
            >
              Hier zijn de lessen.
            </motion.span>
          </h1>

          <p
            ref={subheadRef}
            className="mt-10 md:mt-14 text-lg md:text-xl text-white/65 max-w-2xl leading-relaxed"
            style={reduceMotion ? undefined : { opacity: 0 }}
          >
            Wij betaalden €8.250 voor begeleiding. Eén adviesgesprek kostte{" "}
            {ADVIESGESPREK_PRICE}. Het €8K Handboek geeft je voor €297 het
            volledige systeem.
          </p>

          <div
            ref={ctaRef}
            className="mt-10 md:mt-12 flex flex-wrap items-center gap-4"
            style={reduceMotion ? undefined : { opacity: 0 }}
          >
            <Link
              href="/pricing"
              data-cursor="cta"
              className="group relative inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C2410C] text-white font-medium text-base hover:bg-[#A8370A] transition-colors"
            >
              Toegang krijgen
              <span aria-hidden className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              href="/verhaal"
              className="inline-flex items-center px-7 py-3.5 rounded-full border border-white/20 text-white/90 hover:bg-white/5 hover:border-white/40 transition-colors"
            >
              Lees mijn verhaal
            </Link>
          </div>
        </Container>

        {/* Scroll hint */}
        <motion.div
          ref={scrollHintRef}
          aria-hidden="true"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2.2, ease }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="relative h-10 w-px overflow-hidden">
            <motion.span
              initial={{ y: -20 }}
              animate={reduceMotion ? { y: 0 } : { y: 40 }}
              transition={{
                duration: 1.6,
                ease: "easeInOut",
                repeat: reduceMotion ? 0 : Infinity,
                repeatType: "loop",
              }}
              className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-white/60 to-transparent"
            />
          </div>
        </motion.div>
      </motion.section>
    </div>
  );
}
