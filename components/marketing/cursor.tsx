"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

/**
 * Desktop-only Phantom-stijl cursor. Een kleine amber dot die de muis volgt
 * en uitvergroot bij hovers over CTA's en links. Op touch/mobile is dit
 * een no-op.
 */
export function Cursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState<"none" | "link" | "cta">("none");

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 360, damping: 30, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 360, damping: 30, mass: 0.4 });
  const rafRef = useRef(0);

  useEffect(() => {
    if (reduceMotion) return;
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);

    let nextX = 0;
    let nextY = 0;

    function move(e: PointerEvent) {
      nextX = e.clientX;
      nextY = e.clientY;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        x.set(nextX);
        y.set(nextY);
      });

      // Hover-state detection (sample directly under pointer)
      const el = document.elementFromPoint(nextX, nextY) as HTMLElement | null;
      if (!el) {
        setHover("none");
        return;
      }
      const cta = el.closest<HTMLElement>("[data-cursor='cta']");
      if (cta) {
        setHover("cta");
        return;
      }
      const interactive = el.closest("a, button, [role='button'], [data-cursor='link']");
      setHover(interactive ? "link" : "none");
    }

    function leave() {
      x.set(-100);
      y.set(-100);
      setHover("none");
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    document.documentElement.classList.add("has-custom-cursor");

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [reduceMotion, x, y]);

  if (!enabled) return null;

  const size = hover === "cta" ? 56 : hover === "link" ? 32 : 10;

  return (
    <>
      <motion.div
        aria-hidden
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
          width: size,
          height: size,
        }}
        className="pointer-events-none fixed left-0 top-0 z-[100] rounded-full mix-blend-difference bg-[#E8946A] transition-[width,height,background-color] duration-200 ease-out will-change-transform"
      />
    </>
  );
}
