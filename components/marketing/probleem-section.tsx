"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Container } from "./container";

const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ProbleemSection() {
  const reduceMotion = useReducedMotion();
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });

  const stagger = (delay: number) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    animate: inView
      ? { opacity: 1, y: 0 }
      : reduceMotion
        ? { opacity: 1, y: 0 }
        : { opacity: 0, y: 28 },
    transition: { duration: 0.9, delay: reduceMotion ? 0 : delay, ease },
  });

  return (
    <section
      ref={ref}
      data-theme="light"
      className="relative w-full bg-[#F8F7F4] text-[#1A1A1F] py-32 md:py-48"
    >
      <Container>
        <motion.p {...stagger(0)} className="text-eyebrow text-[#1A1A1F]/55">
          Het probleem
        </motion.p>

        <motion.h2
          {...stagger(0.12)}
          className="mt-6 text-statement text-5xl md:text-7xl lg:text-[5.5rem] max-w-5xl"
        >
          Niemand bereidt je voor op de gesprekken die komen.
        </motion.h2>

        <motion.div
          {...stagger(0.24)}
          className="mt-16 md:mt-24 max-w-2xl text-lg md:text-xl text-[#1A1A1F]/65 leading-relaxed"
        >
          <p>
            Toen ik op 15 april 2026 faillissement aanvroeg, had ik een advocaat.
            Een adviseur. €7.500 betaald aan begeleiding. Maar niemand vertelde
            me hoe ik mijn personeel moest inlichten. Wat ik wel en niet mocht
            zeggen tegen klanten. Hoe ik het gesprek met mijn vrouw zou voeren.
          </p>
        </motion.div>

        <motion.div
          {...stagger(0.36)}
          className="mt-16 md:mt-24 max-w-3xl"
        >
          <p className="relative pl-6 md:pl-10 text-xl md:text-2xl font-semibold tracking-tight text-[#1A1A1F]">
            <span
              aria-hidden
              className="absolute left-0 top-2 bottom-2 w-[3px] bg-[#C2410C]"
            />
            De juridische kant was geregeld. De menselijke kant niet.
          </p>
        </motion.div>
      </Container>
    </section>
  );
}
