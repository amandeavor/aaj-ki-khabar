import type { MetadataRoute } from "next";
import { siteBaseUrl } from "@/lib/sanity/env";

const DISALLOW_PATHS = [
  "/studio",
  "/api/",
  "/preview",
  "/draft",
  "/*?q=",
  "/*?search=",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "Googlebot-News",
        allow: "/",
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: DISALLOW_PATHS,
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW_PATHS,
      },
    ],
    sitemap: [
      `${siteBaseUrl}/sitemap.xml`,
      `${siteBaseUrl}/news-sitemap.xml`,
    ],
  };
}
