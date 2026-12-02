import type { MetadataRoute } from "next";
import {
  getAllArchiveSlugs,
  getAllAuthors,
  getAllCategories,
  getAllRegions,
} from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, regions, authors] = await Promise.all([
    getAllArchiveSlugs(),
    Promise.resolve(getAllCategories()),
    Promise.resolve(getAllRegions()),
    Promise.resolve(getAllAuthors()),
  ]);

  const staticRoutes = [
    "",
    "/epaper",
    "/about",
    "/contact",
    "/editorial-policy",
    "/corrections-policy",
    "/grievance-officer",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${siteBaseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? ("always" as const) : ("monthly" as const),
    priority: route === "" ? 1 : 0.4,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${siteBaseUrl}/category/${cat.slug_en}`,
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const regionEntries: MetadataRoute.Sitemap = regions.map((reg) => ({
    url: `${siteBaseUrl}/state/${reg.slug_en}`,
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const authorEntries: MetadataRoute.Sitemap = authors.map((author) => ({
    url: `${siteBaseUrl}/author/${author.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${siteBaseUrl}/${article.category_slug}/${article.slug_en}`,
    lastModified: new Date(article.updated_at || article.published_at),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  return [
    ...staticRoutes,
    ...categoryEntries,
    ...regionEntries,
    ...authorEntries,
    ...articleEntries,
  ];
}
