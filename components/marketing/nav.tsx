"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

const links = [
  { href: "/verhaal", label: "Verhaal" },
  { href: "/handboek", label: "Handboek" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

type Theme = "dark" | "light";

export function Nav() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  // Detect the theme of the section currently under the nav by sampling a
  // pixel just below the nav and reading the computed background-color of
  // the nearest themed container. Falls back to luminance of any element.
  useEffect(() => {
    function detectTheme(): Theme {
      const el = document.elementFromPoint(window.innerWidth / 2, 56) as
        | HTMLElement
        | null;
      if (!el) return "dark";

      // Walk up looking for an explicit data-theme attribute first.
      const themed = el.closest<HTMLElement>("[data-theme]");
      if (themed?.dataset.theme === "light") return "light";
      if (themed?.dataset.theme === "dark") return "dark";

      // Otherwise read the closest non-transparent background.
      let cursor: HTMLElement | null = el;
      while (cursor) {
        const bg = getComputedStyle(cursor).backgroundColor;
        const m = bg.match(/\d+(\.\d+)?/g);
        if (m && (m.length === 3 || (m.length === 4 && Number(m[3]) > 0.1))) {
          const [r, g, b] = m.map(Number);
          // Perceived luminance — bright surface = light theme.
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          return lum > 130 ? "light" : "dark";
        }
        cursor = cursor.parentElement;
      }
      return "dark";
    }

    let raf = 0;
    function measure() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 50);
        setTheme(detectTheme());
      });
    }
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const isLight = theme === "light";

  return (
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <motion.nav
        initial={reduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "pointer-events-auto rounded-full border transition-all duration-400",
          "px-2 py-2 flex items-center gap-1 backdrop-blur-md",
          isLight
            ? "bg-white/75 border-[#1A1A1F]/10 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.18)]"
            : scrolled
              ? "bg-[#1A1A1F]/70 border-white/10 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.4)]"
              : "bg-white/5 border-white/10",
        )}
        style={{ transitionDuration: "400ms" }}
      >
        <Link
          href="/"
          className={cn(
            "px-4 py-1.5 text-sm font-semibold tracking-tight transition-colors",
            isLight ? "text-[#1A1A1F]" : "text-[#F5EDE3]",
          )}
        >
          €8K Handboek
        </Link>
        <ul className="hidden md:flex items-center">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "px-3 py-1.5 text-sm rounded-full transition-colors",
                  isLight
                    ? "text-[#1A1A1F]/65 hover:text-[#1A1A1F] hover:bg-[#1A1A1F]/5"
                    : "text-[#F5EDE3]/75 hover:text-[#F5EDE3] hover:bg-white/10",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/pricing"
          className={cn(
            "hidden md:inline-flex ml-2 px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
            "bg-[#C2410C] text-[#F5EDE3] hover:bg-[#A8370A]",
          )}
        >
          Toegang krijgen
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Sluit menu" : "Open menu"}
          className={cn(
            "md:hidden p-2 rounded-full transition-colors",
            isLight ? "text-[#1A1A1F]" : "text-[#F5EDE3]",
          )}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </motion.nav>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="md:hidden pointer-events-auto fixed inset-0 top-20 px-6"
        >
          <div className="bg-[#F8F7F4] text-[#1A1A1F] border border-[#1A1A1F]/10 rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-lg hover:text-[#C2410C] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center px-5 py-2.5 rounded-full bg-[#C2410C] text-[#F5EDE3] font-medium"
            >
              Toegang krijgen
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
