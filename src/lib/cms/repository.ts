import { cache } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DESK_AUTHOR,
  DEFAULT_REGIONS,
} from "@/data/defaults";
import {
  detectLegacyHindiFont,
  generateHinglishSlug,
  normalizeHindiText,
} from "@/lib/hindi";
import { sanityFetch } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/lib/sanity/env";
import {
  ALL_ARCHIVE_SLUGS_QUERY,
  ARTICLE_BY_SLUG_QUERY,
  ARTICLES_BY_CATEGORY_QUERY,
  ARTICLES_BY_REGION_QUERY,
  AUTHORS_LIST_QUERY,
  AUTHOR_WITH_ARTICLES_QUERY,
  CATEGORIES_LIST_QUERY,
  HOMEPAGE_QUERY,
  LATEST_ARTICLES_QUERY,
  RECENT_48H_ARTICLES_QUERY,
  REGIONS_LIST_QUERY,
  RELATED_ARTICLES_QUERY,
  SEARCH_ARTICLES_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/lib/sanity/queries";
import type {
  Article,
  Author,
  BreakingTicker,
  CategoryOrRegion,
  HomepageCategoryModuleConfig,
  HomepageData,
  PaginatedArticlesResult,
  SiteSettings,
} from "@/types/cms";

const PAGE_SIZE_DEFAULT = 10;
const DEFAULT_CATEGORY: CategoryOrRegion = DEFAULT_CATEGORIES[0];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  featured_lead_id: null,
  show_breaking_ticker: true,
  show_latest_wire: true,
  show_regional_section: true,
  show_trending_section: true,
  show_opinion_section: true,
  homepage_category_modules: [],
  site_title_hi: "ताज़ा समाचार",
  site_tagline_en: "Taaza Samachar",
  header_nav_categories: [],
  footer_about_hi: "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल।",
  contact_email: "",
  contact_phone: "",
  office_address: "",
  grievance_officer_name: "",
  grievance_officer_email: "",
  whatsapp_url: "",
  youtube_url: "",
  x_url: "",
};

async function fetchSanitySafe<T>(
  label: string,
  options: Parameters<typeof sanityFetch<T>>[0]
): Promise<T | null> {
  if (!isSanityConfigured) return null;
  try {
    return await sanityFetch<T>(options);
  } catch (error) {
    console.error(`[CMS] Failed to fetch ${label}:`, error);
    return null;
  }
}

function createPaginatedResult(
  items: Article[],
  total: number,
  page: number,
  pageSize: number
): PaginatedArticlesResult {
  const safeTotal = Math.max(total, items.length);
  return {
    items: items.map(normalizeArticle),
    total: safeTotal,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(safeTotal / pageSize)),
  };
}

function normalizeSiteSettings(raw?: Partial<SiteSettings> | null): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  return {
    featured_lead_id: raw.featured_lead_id ?? null,
    show_breaking_ticker: raw.show_breaking_ticker ?? true,
    show_latest_wire: raw.show_latest_wire ?? true,
    show_regional_section: raw.show_regional_section ?? true,
    show_trending_section: raw.show_trending_section ?? true,
    show_opinion_section: raw.show_opinion_section ?? true,
    homepage_category_modules: Array.isArray(raw.homepage_category_modules)
      ? raw.homepage_category_modules.filter((m) => Boolean(m?.category?.slug_en))
      : [],
    site_title_hi: raw.site_title_hi?.trim() || DEFAULT_SITE_SETTINGS.site_title_hi,
    site_tagline_en:
      raw.site_tagline_en?.trim() || DEFAULT_SITE_SETTINGS.site_tagline_en,
    header_nav_categories: Array.isArray(raw.header_nav_categories)
      ? raw.header_nav_categories.filter((c) => Boolean(c?.slug_en))
      : [],
    footer_about_hi:
      raw.footer_about_hi?.trim() || DEFAULT_SITE_SETTINGS.footer_about_hi,
    contact_email: raw.contact_email?.trim() || "",
    contact_phone: raw.contact_phone?.trim() || "",
    office_address: raw.office_address?.trim() || "",
    grievance_officer_name: raw.grievance_officer_name?.trim() || "",
    grievance_officer_email: raw.grievance_officer_email?.trim() || "",
    whatsapp_url: raw.whatsapp_url?.trim() || "",
    youtube_url: raw.youtube_url?.trim() || "",
    x_url: raw.x_url?.trim() || "",
  };
}

function normalizeArticle(raw: Article): Article {
  const title = raw.title_hi?.trim() || "ताज़ा समाचार";
  const category = raw.category?.slug_en ? raw.category : DEFAULT_CATEGORY;
  const author = raw.author?.slug ? raw.author : DEFAULT_DESK_AUTHOR;
  const slug = raw.slug_en?.trim() || generateHinglishSlug(title) || raw.id;
  const nowIso = new Date().toISOString();

  return {
    ...raw,
    title_hi: title,
    summary_hi: raw.summary_hi?.trim() || title,
    highlights_hi: Array.isArray(raw.highlights_hi)
      ? raw.highlights_hi.filter(Boolean)
      : [],
    slug_en: slug,
    body: Array.isArray(raw.body) ? raw.body : [],
    featured_image: {
      asset_url:
        raw.featured_image?.asset_url?.trim() || "/images/news-placeholder.svg",
      alt_text_hi: raw.featured_image?.alt_text_hi?.trim() || title,
      caption_hi: raw.featured_image?.caption_hi?.trim() || "",
      credit: raw.featured_image?.credit?.trim() || "",
      width: raw.featured_image?.width,
      height: raw.featured_image?.height,
    },
    category_id: raw.category_id || category.id,
    category,
    subcategory: raw.subcategory?.slug_en ? raw.subcategory : null,
    region: raw.region?.slug_en ? raw.region : null,
    tags: [],
    author_id: raw.author_id || author.id,
    author,
    status: raw.status || "published",
    is_breaking: Boolean(raw.is_breaking),
    is_opinion: Boolean(raw.is_opinion),
    published_at: raw.published_at || nowIso,
    updated_at: raw.updated_at || raw.published_at || nowIso,
    seo_title: raw.seo_title?.trim() || title,
    seo_description: raw.seo_description?.trim() || raw.summary_hi?.trim() || title,
    canonical_url: raw.canonical_url?.trim() || "",
  };
}

function isTickerActive(
  ticker: BreakingTicker | null | undefined
): ticker is BreakingTicker {
  if (!ticker || !ticker.is_breaking) return false;
  if (!ticker.expires_at) return true;
  const expiresAt = new Date(ticker.expires_at).getTime();
  return !Number.isNaN(expiresAt) && expiresAt > Date.now();
}

function buildCategoryModules(
  articles: Article[],
  customModules: HomepageCategoryModuleConfig[] = []
) {
  const sourceList =
    customModules.length > 0
      ? customModules.map((mod, idx) => ({
          key: `${mod.category.slug_en}-${idx}`,
          slug: mod.category.slug_en,
          title: mod.title_hi?.trim() || mod.category.name_hi,
          maxItems: Math.max(1, mod.max_items ?? 4),
          includeSubcategory: true,
        }))
      : DEFAULT_CATEGORIES.map((cat) => ({
          key: cat.slug_en,
          slug: cat.slug_en,
          title: cat.name_hi,
          maxItems: 4,
          includeSubcategory: false,
        }));

  return sourceList
    .map((cfg) => {
      const matched = articles.filter(
        (a) =>
          a.category.slug_en === cfg.slug ||
          (cfg.includeSubcategory && a.subcategory?.slug_en === cfg.slug)
      );
      if (matched.length === 0) return null;
      return {
        key: cfg.key,
        title_hi: cfg.title,
        slug_en: cfg.slug,
        featured: matched[0],
        compact: matched.slice(1, cfg.maxItems),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);
}

function buildHomepageFromArticles(params: {
  siteSettings: SiteSettings;
  breakingTicker: BreakingTicker | null;
  articles: Article[];
  regions: CategoryOrRegion[];
}): HomepageData {
  const sorted = params.articles
    .map(normalizeArticle)
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );

  const pinnedLead = params.siteSettings.featured_lead_id
    ? sorted.find((a) => a.id === params.siteSettings.featured_lead_id)
    : undefined;
  const primaryLead = pinnedLead ?? sorted[0] ?? null;
  const remaining = primaryLead
    ? sorted.filter((a) => a.id !== primaryLead.id)
    : [];

  const regionalArticlesBySlug: Record<string, Article[]> = {};
  for (const region of params.regions) {
    regionalArticlesBySlug[region.slug_en] = sorted
      .filter((a) => a.region?.slug_en === region.slug_en)
      .slice(0, 4);
  }

  const trendingStories = sorted
    .filter((a) => typeof a.trending_rank === "number")
    .sort((a, b) => (a.trending_rank ?? 99) - (b.trending_rank ?? 99))
    .slice(0, 4);

  return {
    siteSettings: params.siteSettings,
    breakingTicker:
      params.siteSettings.show_breaking_ticker &&
      isTickerActive(params.breakingTicker)
        ? params.breakingTicker
        : null,
    primaryLead,
    secondaryLeads: remaining.slice(0, 3),
    latestWire: sorted.slice(0, 9),
    regionalTabs: params.regions,
    regionalArticlesBySlug,
    trendingStories,
    categoryModules: buildCategoryModules(
      sorted,
      params.siteSettings.homepage_category_modules
    ),
    opinionAndExplainers: sorted.filter((a) => a.is_opinion).slice(0, 3),
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const raw = await fetchSanitySafe<Partial<SiteSettings> | null>(
    "siteSettings",
    {
      query: SITE_SETTINGS_QUERY,
      tags: ["siteSettings", "homepage"],
      revalidate: 15,
    }
  );
  return raw ? normalizeSiteSettings(raw) : DEFAULT_SITE_SETTINGS;
});

export const getHomepageData = cache(async (): Promise<HomepageData> => {
  const res = await fetchSanitySafe<{
    siteSettings: Partial<SiteSettings> | null;
    breakingTicker: BreakingTicker | null;
    articles: Article[];
    regions: CategoryOrRegion[];
  }>("homepage", {
    query: HOMEPAGE_QUERY,
    tags: ["homepage", "siteSettings", "article", "breakingTicker"],
    revalidate: 15,
  });

  return buildHomepageFromArticles({
    siteSettings: normalizeSiteSettings(res?.siteSettings),
    breakingTicker: res?.breakingTicker ?? null,
    articles: Array.isArray(res?.articles) ? res.articles : [],
    regions: res?.regions?.length ? res.regions : DEFAULT_REGIONS,
  });
});

export const getBreakingTicker = cache(async (): Promise<BreakingTicker | null> => {
  const data = await getHomepageData();
  return data.breakingTicker;
});

export const getArticleBySlug = cache(
  async (slug: string, categorySlug?: string): Promise<Article | null> => {
    const article = await fetchSanitySafe<Article | null>(
      `article "${slug}"`,
      {
        query: ARTICLE_BY_SLUG_QUERY,
        params: { slug },
        tags: [`article:${slug}`, "article"],
        revalidate: 15,
      }
    );
    if (!article) return null;
    const normalized = normalizeArticle(article);
    if (categorySlug && normalized.category.slug_en !== categorySlug) {
      return null;
    }
    return normalized;
  }
);

export const getRelatedArticles = cache(
  async (categorySlug: string, excludeSlug: string): Promise<Article[]> => {
    const items = await fetchSanitySafe<Article[]>("related articles", {
      query: RELATED_ARTICLES_QUERY,
      params: { categorySlug, excludeSlug },
      tags: [`category:${categorySlug}`, "article"],
      revalidate: 15,
    });
    return Array.isArray(items) ? items.map(normalizeArticle) : [];
  }
);

export const getArticlesByCategory = cache(
  async (
    slug: string,
    page = 1,
    pageSize = PAGE_SIZE_DEFAULT
  ): Promise<{
    category: CategoryOrRegion | null;
    results: PaginatedArticlesResult;
  }> => {
    const safePage = Math.max(1, page);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const fallbackCat = DEFAULT_CATEGORIES.find((c) => c.slug_en === slug) ?? null;

    const res = await fetchSanitySafe<{
      category: CategoryOrRegion | null;
      total: number;
      items: Article[];
    }>(`category "${slug}"`, {
      query: ARTICLES_BY_CATEGORY_QUERY,
      params: { slug, start, end },
      tags: [`category:${slug}`, "article"],
      revalidate: 15,
    });

    const category = res?.category ?? fallbackCat;
    const items = Array.isArray(res?.items) ? res.items : [];
    return {
      category,
      results: createPaginatedResult(items, res?.total ?? 0, safePage, pageSize),
    };
  }
);

export const getArticlesByRegion = cache(
  async (
    slug: string,
    page = 1,
    pageSize = PAGE_SIZE_DEFAULT
  ): Promise<{
    region: CategoryOrRegion | null;
    results: PaginatedArticlesResult;
  }> => {
    const safePage = Math.max(1, page);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;
    const fallbackReg = DEFAULT_REGIONS.find((r) => r.slug_en === slug) ?? null;

    const res = await fetchSanitySafe<{
      region: CategoryOrRegion | null;
      total: number;
      items: Article[];
    }>(`region "${slug}"`, {
      query: ARTICLES_BY_REGION_QUERY,
      params: { slug, start, end },
      tags: [`region:${slug}`, "article"],
      revalidate: 15,
    });

    const region = res?.region ?? fallbackReg;
    const items = Array.isArray(res?.items) ? res.items : [];
    return {
      region,
      results: createPaginatedResult(items, res?.total ?? 0, safePage, pageSize),
    };
  }
);

export const getAuthorBySlug = cache(
  async (
    slug: string,
    page = 1,
    pageSize = PAGE_SIZE_DEFAULT
  ): Promise<{ author: Author | null; results: PaginatedArticlesResult }> => {
    const safePage = Math.max(1, page);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;

    const res = await fetchSanitySafe<{
      author: Author | null;
      total: number;
      items: Article[];
    }>(`author "${slug}"`, {
      query: AUTHOR_WITH_ARTICLES_QUERY,
      params: { slug, start, end },
      tags: [`author:${slug}`, "article"],
      revalidate: 15,
    });

    if (res?.author) {
      return {
        author: res.author,
        results: createPaginatedResult(
          res.items ?? [],
          res.total ?? 0,
          safePage,
          pageSize
        ),
      };
    }

    return {
      author: slug === DEFAULT_DESK_AUTHOR.slug ? DEFAULT_DESK_AUTHOR : null,
      results: createPaginatedResult([], 0, safePage, pageSize),
    };
  }
);

export async function searchArticles(
  rawQuery: string,
  categorySlug = ""
): Promise<{
  items: Article[];
  normalizedQuery: string;
  legacyFontError?: string;
}> {
  const normalizedQuery = normalizeHindiText(rawQuery).trim();
  const legacyCheck = detectLegacyHindiFont(normalizedQuery);
  if (legacyCheck.isLegacy) {
    return {
      items: [],
      normalizedQuery,
      legacyFontError: legacyCheck.reason,
    };
  }

  const items = normalizedQuery
    ? await fetchSanitySafe<Article[]>("search articles", {
        query: SEARCH_ARTICLES_QUERY,
        params: { term: `*${normalizedQuery}*`, category: categorySlug },
        revalidate: 15,
      })
    : await fetchSanitySafe<Article[]>("latest articles", {
        query: LATEST_ARTICLES_QUERY,
        params: { category: categorySlug },
        revalidate: 15,
      });

  return {
    items: Array.isArray(items) ? items.map(normalizeArticle) : [],
    normalizedQuery: normalizedQuery ? normalizedQuery : "",
  };
}

export const getRecent48hArticles = cache(async (): Promise<Article[]> => {
  const cutoffIso = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const items = await fetchSanitySafe<Article[]>("48h news sitemap articles", {
    query: RECENT_48H_ARTICLES_QUERY,
    params: { cutoffIso },
    tags: ["news-sitemap", "article"],
    revalidate: 30,
  });
  return Array.isArray(items) ? items.slice(0, 1000).map(normalizeArticle) : [];
});

export const getAllArchiveSlugs = cache(
  async (): Promise<
    Array<{
      slug_en: string;
      category_slug: string;
      updated_at: string;
      published_at: string;
    }>
  > => {
    const items = await fetchSanitySafe<
      Array<{
        slug_en: string;
        category_slug: string;
        updated_at: string;
        published_at: string;
      }>
    >("archive slugs", {
      query: ALL_ARCHIVE_SLUGS_QUERY,
      tags: ["sitemap", "article"],
      revalidate: 60,
    });
    return Array.isArray(items) ? items : [];
  }
);

export const getAllCategories = cache(async (): Promise<CategoryOrRegion[]> => {
  const items = await fetchSanitySafe<CategoryOrRegion[]>("categories", {
    query: CATEGORIES_LIST_QUERY,
    tags: ["category", "homepage"],
    revalidate: 60,
  });
  return items && items.length > 0 ? items : DEFAULT_CATEGORIES;
});

export const getAllRegions = cache(async (): Promise<CategoryOrRegion[]> => {
  const items = await fetchSanitySafe<CategoryOrRegion[]>("regions", {
    query: REGIONS_LIST_QUERY,
    tags: ["region", "homepage"],
    revalidate: 60,
  });
  return items && items.length > 0 ? items : DEFAULT_REGIONS;
});

export const getAllAuthors = cache(async (): Promise<Author[]> => {
  const items = await fetchSanitySafe<Author[]>("authors", {
    query: AUTHORS_LIST_QUERY,
    tags: ["author"],
    revalidate: 60,
  });
  return Array.isArray(items) ? items : [];
});
