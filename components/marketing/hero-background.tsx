"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";

/**
 * Subtiele dalende lijn-grafiek als visuele metafoor van financiële val.
 * - Bij page load: lijn tekent zich progressief in.
 * - Tijdens scroll (pinned hero): de break-punten kloppen door, glow versterkt.
 */
export function HeroBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const yShift = useTransform(scrollY, [0, 800], [0, reduceMotion ? 0 : 60]);
  const glowOpacity = useTransform(scrollY, [0, 600], [0.4, 0.9]);

  return (
    <motion.div
      ref={ref}
      style={{ y: yShift }}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="lineFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C2410C" stopOpacity="0" />
            <stop offset="30%" stopColor="#C2410C" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#E8946A" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="gridFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.06" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pulseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C2410C" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C2410C" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="grid"
            x="0"
            y="0"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 80 0 L 0 0 0 80"
              fill="none"
              stroke="white"
              strokeOpacity="0.05"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* faint grid */}
        <rect width="1440" height="900" fill="url(#grid)" />
        <rect width="1440" height="900" fill="url(#gridFade)" />

        {/* descending line: smooth top-left → mid; then sharp drop */}
        <motion.path
          d="M 0 280 C 200 280, 320 290, 480 340 S 720 480, 880 530 L 980 540 L 990 720 L 1100 740 L 1110 860 L 1440 870"
          fill="none"
          stroke="url(#lineFade)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2.6,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.5,
          }}
        />

        {/* break points: mei 2025 + april 2026 */}
        <motion.circle
          cx="980"
          cy="540"
          r="60"
          fill="url(#pulseGlow)"
          style={{ opacity: glowOpacity }}
        />
        <motion.circle
          cx="980"
          cy="540"
          r="3"
          fill="#E8946A"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 2.4 }}
        />

        <motion.circle
          cx="1100"
          cy="740"
          r="80"
          fill="url(#pulseGlow)"
          style={{ opacity: glowOpacity }}
        />
        <motion.circle
          cx="1100"
          cy="740"
          r="4"
          fill="#E8946A"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 2.8 }}
        />
      </svg>

      {/* vignette to fade edges into background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F14] via-transparent to-[#0F0F14]" />
    </motion.div>
  );
}
