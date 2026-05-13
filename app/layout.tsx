import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { JsonLd, organizationLd, websiteLd } from "@/components/seo/json-ld";
import { PlausibleScript } from "@/components/analytics/plausible";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Het €8K Handboek",
    template: "%s · Het €8K Handboek",
  },
  description:
    "Een jaar geleden: €5 miljoen waardering. Vandaag: failliet. Hier zijn de lessen. Voor Nederlandse ondernemers in financiële stress.",
  metadataBase: new URL("https://8khandboek.nl"),
  openGraph: {
    title: "Het €8K Handboek",
    description:
      "Wat ik leerde nadat mijn bedrijf op €5M waardering failliet ging. Voor €297.",
    type: "website",
    locale: "nl_NL",
    siteName: "Het €8K Handboek",
  },
  twitter: {
    card: "summary_large_image",
    title: "Het €8K Handboek",
    description:
      "Wat ik leerde nadat mijn bedrijf op €5M waardering failliet ging. Voor €297.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
        <PlausibleScript />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-foreground focus:text-background focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Spring naar inhoud
        </a>
        {children}
      </body>
    </html>
  );
}
