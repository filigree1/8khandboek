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

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <motion.nav
        initial={reduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "pointer-events-auto rounded-full border transition-all duration-300",
          "px-2 py-2 flex items-center gap-1",
          scrolled
            ? "bg-background/80 border-border backdrop-blur-md shadow-sm"
            : "bg-white/5 border-white/10 backdrop-blur-sm",
        )}
      >
        <Link
          href="/"
          className={cn(
            "px-4 py-1.5 text-sm font-semibold tracking-tight transition-colors",
            scrolled ? "text-foreground" : "text-white",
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
                  scrolled
                    ? "text-muted-foreground hover:text-foreground hover:bg-accent"
                    : "text-white/80 hover:text-white hover:bg-white/10",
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
            "hidden md:inline-flex ml-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all",
            "bg-primary text-primary-foreground hover:bg-primary/90",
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
            scrolled ? "text-foreground" : "text-white",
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
          <div className="bg-background border border-border rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-lg text-foreground hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-medium"
            >
              Toegang krijgen
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
