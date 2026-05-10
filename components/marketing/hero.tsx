"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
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

  return (
    <section className="relative min-h-screen bg-[oklch(0.18_0.005_280)] text-[oklch(0.97_0.004_85)] dark overflow-hidden flex items-center pt-24 pb-32">
      <HeroBackground />

      <Container className="relative z-10">
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="text-eyebrow text-white/60 mb-8"
        >
          Het €8K Handboek
        </motion.p>

        <h1 className="text-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl">
          {lines.map((line, i) => (
            <motion.span
              key={line}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.2 + i * 0.2,
                ease,
              }}
              className="block"
            >
              {line}
            </motion.span>
          ))}

          <motion.span
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.0, ease }}
            className="block mt-6 md:mt-8 text-primary"
          >
            Vandaag: failliet.
          </motion.span>

          <motion.span
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.3, ease }}
            className="block mt-6 md:mt-8"
          >
            Hier zijn de lessen.
          </motion.span>
        </h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.7, ease }}
          className="mt-10 md:mt-12 text-lg md:text-xl text-white/70 max-w-2xl leading-relaxed"
        >
          Wij betaalden €7.500 aan begeleiding plus €750 aan adviesgesprekken.
          Voor advies dat ik nu deel met andere ondernemers, voor €297.
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 2.0, ease }}
          className="mt-12 flex flex-wrap items-center gap-4"
        >
          <Link
            href="/pricing"
            className="inline-flex items-center px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-medium text-base hover:bg-primary/90 transition-colors"
          >
            Toegang krijgen
          </Link>
          <Link
            href="/verhaal"
            className="inline-flex items-center px-7 py-3.5 rounded-full border border-white/15 text-white hover:bg-white/5 transition-colors"
          >
            Lees mijn verhaal
          </Link>
        </motion.div>
      </Container>
    </section>
  );
}
