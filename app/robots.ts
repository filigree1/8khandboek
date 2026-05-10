import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard",
          "/programma",
          "/tools",
          "/reflecties",
          "/sparring",
          "/profiel",
          "/onboarding",
          "/welkom",
        ],
      },
    ],
    sitemap: "https://8khandboek.nl/sitemap.xml",
  };
}
