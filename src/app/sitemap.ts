import type { MetadataRoute } from "next";
import {
  getAllArchiveSlugs,
  getAllAuthors,
  getAllCategories,
  getAllPublishedPageSlugs,
  getAllRegions,
} from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, regions, authors, cmsPages] = await Promise.all([
    getAllArchiveSlugs(),
    getAllCategories(),
    getAllRegions(),
    getAllAuthors(),
    getAllPublishedPageSlugs(),
  ]);

  const builtinRoutes = [
    "",
    "/about",
    "/contact",
    "/editorial-policy",
    "/corrections-policy",
    "/grievance-officer",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ];
  const builtinSet = new Set(builtinRoutes.map((r) => r.replace(/^\//, "")));

  const latestArticleTime = articles.reduce<Date | undefined>((latest, item) => {
    const raw = item.updated_at || item.published_at;
    if (!raw) return latest;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return latest;
    return !latest || d > latest ? d : latest;
  }, undefined);

  const staticRoutes: MetadataRoute.Sitemap = builtinRoutes.map((route) => ({
    url: `${siteBaseUrl}${route}`,
    ...(route === "" && latestArticleTime ? { lastModified: latestArticleTime } : {}),
    changeFrequency: route === "" ? "always" : "monthly",
    priority: route === "" ? 1 : 0.4,
  }));

  const customPageEntries: MetadataRoute.Sitemap = cmsPages
    .filter((p) => !builtinSet.has(p.slug_en))
    .map((p) => ({
      url: `${siteBaseUrl}/${p.slug_en}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "monthly",
      priority: 0.5,
    }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${siteBaseUrl}/category/${cat.slug_en}`,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const regionEntries: MetadataRoute.Sitemap = regions.map((reg) => ({
    url: `${siteBaseUrl}/state/${reg.slug_en}`,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const authorEntries: MetadataRoute.Sitemap = authors.map((author) => ({
    url: `${siteBaseUrl}/author/${author.slug}`,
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
    ...customPageEntries,
    ...categoryEntries,
    ...regionEntries,
    ...authorEntries,
    ...articleEntries,
  ];
}
