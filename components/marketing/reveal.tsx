"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Initial Y offset in px. Default 30. */
  y?: number;
  /** Threshold percentage when reveal triggers. Default 0.2 (20% in viewport). */
  threshold?: number;
  as?: "div" | "section" | "article" | "li" | "header";
}

/**
 * Fade + Y-translate reveal triggered when element enters viewport.
 * Triggers once, respects prefers-reduced-motion.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 30,
  threshold = 0.2,
  as = "div",
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInView({ triggerOnce: true, threshold });

  const initial = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y };
  const animate = inView ? { opacity: 1, y: 0 } : initial;

  const MotionTag = motion[as] as typeof motion.div;

  return (
    <MotionTag
      ref={ref}
      initial={initial}
      animate={animate}
      transition={{
        duration: 0.8,
        delay: reduceMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
