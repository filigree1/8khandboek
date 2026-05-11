import Image from "next/image";
import Link from "next/link";
import { Container } from "./container";
import { NewsletterForm } from "./newsletter-form";

function LinkedinGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
      className={className}
    >
      <path d="M19 0H5a5 5 0 0 0-5 5v14a5 5 0 0 0 5 5h14a5 5 0 0 0 5-5V5a5 5 0 0 0-5-5ZM8 19H5V8h3v11ZM6.5 6.7a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM20 19h-3v-5.6c0-1.5-.6-2.4-1.8-2.4-1 0-1.6.6-1.8 1.3-.1.2-.1.5-.1.7V19h-3V8h3v1.5c.4-.7 1.4-1.6 3-1.6 2.2 0 3.7 1.4 3.7 4.5V19Z" />
    </svg>
  );
}

const navLinks = [
  { href: "/verhaal", label: "Verhaal" },
  { href: "/handboek", label: "Handboek" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy" },
  { href: "/voorwaarden", label: "Voorwaarden" },
  { href: "/algemene-voorwaarden", label: "Algemene voorwaarden" },
];

export function Footer() {
  return (
    <footer className="relative bg-[#1A1A1F] text-[#F5EDE3] dark overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C2410C]/30 to-transparent" />

      <Container className="py-20 md:py-28">
        <div className="grid md:grid-cols-12 gap-12 md:gap-16">
          {/* Brand + Newsletter */}
          <div className="md:col-span-7 lg:col-span-6">
            <Link
              href="/"
              className="inline-block text-2xl md:text-3xl font-semibold tracking-tight"
            >
              €8K Handboek
            </Link>
            <p className="mt-4 max-w-md text-[#F5EDE3]/65 leading-relaxed">
              Het handboek voor Nederlandse ondernemers in financiële stress.
              Gemaakt door iemand die het zelf doormaakte.
            </p>

            <div className="mt-12 max-w-md">
              <p className="text-eyebrow text-[#F5EDE3]/55 mb-3">
                Aan een groter project
              </p>
              <p className="text-lg md:text-xl tracking-tight leading-snug mb-6">
                Een boek over wat ondernemers niet vertellen. Schrijf je in voor
                updates.
              </p>
              <NewsletterForm />
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 lg:col-span-3">
            <p className="text-eyebrow text-[#F5EDE3]/55 mb-5">Site</p>
            <ul className="space-y-3 text-base">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#F5EDE3]/80 hover:text-[#E8946A] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-2 lg:col-span-3">
            <p className="text-eyebrow text-[#F5EDE3]/55 mb-5">Connect</p>
            <ul className="space-y-3 text-base">
              <li>
                <a
                  href="https://www.linkedin.com/in/andresmith/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[#F5EDE3]/80 hover:text-[#E8946A] transition-colors"
                >
                  <LinkedinGlyph />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:hallo@8khandboek.nl"
                  className="text-[#F5EDE3]/80 hover:text-[#E8946A] transition-colors"
                >
                  hallo@8khandboek.nl
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-10 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-sm text-[#F5EDE3]/55">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Image
              src="/andre.jpg"
              alt=""
              width={64}
              height={64}
              sizes="32px"
              className="h-8 w-8 rounded-full object-cover ring-1 ring-white/15"
            />
            <span>© {new Date().getFullYear()} Het €8K Handboek.</span>
            <span aria-hidden>·</span>
            <span>Gemaakt door Andre Smith.</span>
            <span aria-hidden>·</span>
            <span>KVK 12345678</span>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="hover:text-[#F5EDE3] transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
