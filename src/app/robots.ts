import type { MetadataRoute } from "next";
import { siteBaseUrl } from "@/lib/sanity/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api/"],
      },
    ],
    sitemap: [
      `${siteBaseUrl}/sitemap.xml`,
      `${siteBaseUrl}/news-sitemap.xml`,
    ],
  };
}
