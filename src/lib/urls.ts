import type { Article, NavMenuItem } from "@/types/cms";

export const RESERVED_TOP_LEVEL_SLUGS = new Set([
  "api",
  "_next",
  "studio",
  "category",
  "state",
  "author",
  "search",
  "about",
  "contact",
  "editorial-policy",
  "corrections-policy",
  "grievance-officer",
  "privacy-policy",
  "terms",
  "disclaimer",
  "epaper",
  "news-sitemap.xml",
  "sitemap.xml",
  "rss.xml",
  "ads.txt",
  "robots.txt",
  "favicon.ico",
  "assets",
  "images",
]);

export function normalizeUrlPath(rawPath: string | null | undefined): string {
  const trimmed = (rawPath || "").trim();
  if (!trimmed) return "/";
  const withoutOrigin = trimmed.replace(/^https?:\/\/[^/]+/i, "");
  const withoutQueryOrHash = withoutOrigin.split(/[?#]/, 1)[0] || "/";
  const rawSegments = withoutQueryOrHash.replace(/\\/g, "/").split("/");
  const resolved: string[] = [];
  for (const seg of rawSegments) {
    if (!seg || seg === ".") continue;
    if (seg === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(seg);
  }
  if (resolved.length === 0) return "/";
  return `/${resolved.join("/")}`.toLowerCase();
}

export function getArticleSectionSlug(
  article: Pick<Article, "section_slug" | "category">
): string {
  return (
    article.section_slug?.trim() ||
    article.category?.slug_en?.trim() ||
    "india"
  );
}

export function getArticlePath(
  article: Pick<Article, "slug_en" | "section_slug" | "category">
): string {
  const section = getArticleSectionSlug(article);
  return `/${section}/${article.slug_en}`;
}

export function getArticleCanonicalUrl(
  article: Pick<Article, "slug_en" | "section_slug" | "category" | "canonical_url">,
  baseUrl: string
): string {
  const custom = article.canonical_url?.trim();
  if (custom && /^https?:\/\//i.test(custom) && isValidHttpOrRelativeUrl(custom)) {
    return custom;
  }
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return `${cleanBase}${getArticlePath(article)}`;
}

export function isValidHttpOrRelativeUrl(value: string | undefined | null): boolean {
  const trimmed = (value || "").trim();
  if (!trimmed) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("\\");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidSocialEmbedUrl(
  platform: string | undefined,
  url: string | undefined
): boolean {
  if (!url?.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (platform === "youtube") {
      return (
        host === "youtube.com" ||
        host === "www.youtube.com" ||
        host === "m.youtube.com" ||
        host === "youtu.be" ||
        host === "www.youtube-nocookie.com"
      );
    }
    if (platform === "x") {
      return host === "x.com" || host === "www.x.com" || host === "twitter.com" || host === "www.twitter.com";
    }
    if (platform === "instagram") {
      return host === "instagram.com" || host === "www.instagram.com";
    }
    return false;
  } catch {
    return false;
  }
}

export function buildNavHref(item: Partial<NavMenuItem> & {
  category_slug?: string | null;
  region_slug?: string | null;
  page_slug?: string | null;
  external_url?: string | null;
}): string {
  switch (item.target_type) {
    case "home":
      return "/";
    case "search":
      return "/search";
    case "category":
      return item.category_slug ? `/category/${item.category_slug}` : "/";
    case "region":
      return item.region_slug ? `/state/${item.region_slug}` : "/state/uttarakhand";
    case "page":
      return item.page_slug ? `/${item.page_slug}` : "/";
    case "external": {
      const candidate = item.external_url?.trim() || "";
      return isValidHttpOrRelativeUrl(candidate) ? candidate : "#";
    }
    default:
      return item.href?.trim() || "/";
  }
}
