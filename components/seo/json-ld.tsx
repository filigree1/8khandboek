/**
 * Inline JSON-LD blocks. Server-rendered into the HTML, picked up by
 * Googlebot zonder JS. Geen escaping zorgen: JSON.stringify is veilig
 * tegen </script> injection via dangerouslySetInnerHTML — we encoderen
 * forward-slashes voor de zekerheid.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

const SITE = "https://8khandboek.nl";

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Het €8K Handboek",
  url: SITE,
  logo: `${SITE}/favicon.ico`,
  description:
    "Praktische gids voor Nederlandse ondernemers in financiële stress, vanuit eigen ervaring met faillissement.",
  founder: {
    "@type": "Person",
    name: "Andre Smith",
  },
  sameAs: ["https://www.linkedin.com/in/andresmith8k"],
} as const;

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Het €8K Handboek",
  url: SITE,
  inLanguage: "nl-NL",
  publisher: { "@type": "Organization", name: "Het €8K Handboek" },
} as const;

export function productLd(args: {
  name: string;
  description: string;
  priceEur: number;
  path: string;
  sku?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: args.name,
    description: args.description,
    sku: args.sku,
    brand: { "@type": "Brand", name: "Het €8K Handboek" },
    offers: {
      "@type": "Offer",
      url: `${SITE}${args.path}`,
      priceCurrency: "EUR",
      price: args.priceEur.toFixed(2),
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: "Het €8K Handboek" },
    },
  } as const;
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  } as const;
}

export function articleLd(args: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.headline,
    description: args.description,
    image: args.image ? `${SITE}${args.image}` : undefined,
    datePublished: args.datePublished,
    author: { "@type": "Person", name: "Andre Smith" },
    publisher: {
      "@type": "Organization",
      name: "Het €8K Handboek",
      logo: { "@type": "ImageObject", url: `${SITE}/favicon.ico` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE}${args.path}` },
  } as const;
}
