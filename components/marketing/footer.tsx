import Link from "next/link";
import { Container } from "./container";
import { Reveal } from "./reveal";
import { TIERS } from "@/lib/config";

export function Footer() {
  return (
    <footer className="bg-[oklch(0.18_0.005_280)] text-[oklch(0.97_0.004_85)] py-24 md:py-32 dark">
      <Container>
        <Reveal>
          <h2 className="text-display text-4xl md:text-6xl max-w-3xl">
            Begin vandaag. Het wachten is voorbij.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/pricing"
              className="inline-flex items-center px-7 py-3 rounded-full bg-primary text-primary-foreground font-medium text-base hover:bg-primary/90 transition-colors"
            >
              Toegang voor {TIERS.basis.priceDisplay}
            </Link>
            <Link
              href="/verhaal"
              className="inline-flex items-center px-7 py-3 rounded-full border border-white/20 text-white hover:bg-white/5 transition-colors"
            >
              Lees mijn verhaal
            </Link>
          </div>
        </Reveal>

        <div className="mt-24 pt-10 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-sm text-white/60">
          <div>
            © {new Date().getFullYear()} Het €8K Handboek. Gemaakt door Andre Smith.
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/voorwaarden" className="hover:text-white">
                Voorwaarden
              </Link>
            </li>
            <li>
              <Link
                href="/algemene-voorwaarden"
                className="hover:text-white"
              >
                Algemene voorwaarden
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
