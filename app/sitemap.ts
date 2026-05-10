import type { MetadataRoute } from "next";

const BASE = "https://8khandboek.nl";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/verhaal",
    "/handboek",
    "/pricing",
    "/faq",
    "/contact",
    "/privacy",
    "/voorwaarden",
    "/algemene-voorwaarden",
  ];
  return pages.map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1.0 : p === "/pricing" ? 0.9 : 0.7,
  }));
}
