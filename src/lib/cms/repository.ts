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
  if (customModules.length > 0) {
    return customModules
      .map((mod, idx) => {
        const slug = mod.category.slug_en;
        const matched = articles.filter(
          (a) => a.category.slug_en === slug || a.subcategory?.slug_en === slug
        );
        if (matched.length === 0) return null;
        const maxItems = Math.max(1, mod.max_items ?? 4);
        return {
          key: `${slug}-${idx}`,
          title_hi: mod.title_hi?.trim() || mod.category.name_hi,
          slug_en: slug,
          featured: matched[0],
          compact: matched.slice(1, maxItems),
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);
  }

  return DEFAULT_CATEGORIES.map((cat) => {
    const matched = articles.filter((a) => a.category.slug_en === cat.slug_en);
    if (matched.length === 0) return null;
    return {
      key: cat.slug_en,
      title_hi: cat.name_hi,
      slug_en: cat.slug_en,
      featured: matched[0],
      compact: matched.slice(1, 4),
    };
  }).filter((m): m is NonNullable<typeof m> => m !== null);
}

function buildHomepageFromArticles(params: {
  siteSettings: SiteSettings;
  breakingTicker: BreakingTicker | null;
  articles: Article[];
  regions: CategoryOrRegion[];
}): HomepageData {
  const normalized = params.articles.map(normalizeArticle);
  const sorted = [...normalized].sort(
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

  const secondaryLeads = remaining.slice(0, 3);
  const latestWire = sorted.slice(0, 9);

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

  const opinionAndExplainers = sorted.filter((a) => a.is_opinion).slice(0, 3);

  return {
    siteSettings: params.siteSettings,
    breakingTicker:
      params.siteSettings.show_breaking_ticker &&
      isTickerActive(params.breakingTicker)
        ? params.breakingTicker
        : null,
    primaryLead,
    secondaryLeads,
    latestWire,
    regionalTabs: params.regions,
    regionalArticlesBySlug,
    trendingStories,
    categoryModules: buildCategoryModules(
      sorted,
      params.siteSettings.homepage_category_modules
    ),
    opinionAndExplainers,
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (isSanityConfigured) {
    try {
      const raw = await sanityFetch<Partial<SiteSettings> | null>({
        query: SITE_SETTINGS_QUERY,
        tags: ["siteSettings", "homepage"],
        revalidate: 60,
      });
      if (raw) {
        return normalizeSiteSettings(raw);
      }
    } catch (error) {
      console.error("[CMS] Failed to fetch siteSettings from Sanity:", error);
    }
  }
  return DEFAULT_SITE_SETTINGS;
});

export const getHomepageData = cache(async (): Promise<HomepageData> => {
  if (isSanityConfigured) {
    try {
      const res = await sanityFetch<{
        siteSettings: Partial<SiteSettings> | null;
        breakingTicker: BreakingTicker | null;
        articles: Article[];
        regions: CategoryOrRegion[];
      }>({
        query: HOMEPAGE_QUERY,
        tags: ["homepage", "siteSettings", "article", "breakingTicker"],
        revalidate: 60,
      });

      const settings = normalizeSiteSettings(res?.siteSettings);
      return buildHomepageFromArticles({
        siteSettings: settings,
        breakingTicker: res?.breakingTicker ?? null,
        articles: Array.isArray(res?.articles) ? res.articles : [],
        regions: res?.regions?.length ? res.regions : DEFAULT_REGIONS,
      });
    } catch (error) {
      console.error("[CMS] Failed to fetch homepage from Sanity:", error);
    }
  }

  return buildHomepageFromArticles({
    siteSettings: DEFAULT_SITE_SETTINGS,
    breakingTicker: null,
    articles: [],
    regions: DEFAULT_REGIONS,
  });
});

export const getBreakingTicker = cache(async (): Promise<BreakingTicker | null> => {
  const data = await getHomepageData();
  return data.breakingTicker;
});

export const getArticleBySlug = cache(
  async (slug: string, categorySlug?: string): Promise<Article | null> => {
    if (!isSanityConfigured) return null;

    try {
      const article = await sanityFetch<Article | null>({
        query: ARTICLE_BY_SLUG_QUERY,
        params: { slug },
        tags: [`article:${slug}`, "article"],
        revalidate: 3600,
      });
      if (!article) return null;
      const normalized = normalizeArticle(article);
      if (categorySlug && normalized.category.slug_en !== categorySlug) {
        return null;
      }
      return normalized;
    } catch (error) {
      console.error(`[CMS] Failed to fetch article "${slug}" from Sanity:`, error);
      return null;
    }
  }
);

export const getRelatedArticles = cache(
  async (categorySlug: string, excludeSlug: string): Promise<Article[]> => {
    if (!isSanityConfigured) return [];

    try {
      const items = await sanityFetch<Article[]>({
        query: RELATED_ARTICLES_QUERY,
        params: { categorySlug, excludeSlug },
        tags: [`category:${categorySlug}`, "article"],
        revalidate: 300,
      });
      return Array.isArray(items) ? items.map(normalizeArticle) : [];
    } catch (error) {
      console.error("[CMS] Failed to fetch related articles from Sanity:", error);
      return [];
    }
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

    if (isSanityConfigured) {
      try {
        const res = await sanityFetch<{
          category: CategoryOrRegion | null;
          total: number;
          items: Article[];
        }>({
          query: ARTICLES_BY_CATEGORY_QUERY,
          params: { slug, start, end },
          tags: [`category:${slug}`, "article"],
          revalidate: 60,
        });
        const resolvedCat = res?.category ?? fallbackCat;
        if (resolvedCat) {
          const total = res?.total ?? res?.items?.length ?? 0;
          return {
            category: resolvedCat,
            results: {
              items: (res?.items ?? []).map(normalizeArticle),
              total,
              page: safePage,
              pageSize,
              totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
          };
        }
      } catch (error) {
        console.error(`[CMS] Failed to fetch category "${slug}" from Sanity:`, error);
      }
    }

    return {
      category: fallbackCat,
      results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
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

    if (isSanityConfigured) {
      try {
        const res = await sanityFetch<{
          region: CategoryOrRegion | null;
          total: number;
          items: Article[];
        }>({
          query: ARTICLES_BY_REGION_QUERY,
          params: { slug, start, end },
          tags: [`region:${slug}`, "article"],
          revalidate: 60,
        });
        const resolvedReg = res?.region ?? fallbackReg;
        if (resolvedReg) {
          const total = res?.total ?? res?.items?.length ?? 0;
          return {
            region: resolvedReg,
            results: {
              items: (res?.items ?? []).map(normalizeArticle),
              total,
              page: safePage,
              pageSize,
              totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
          };
        }
      } catch (error) {
        console.error(`[CMS] Failed to fetch region "${slug}" from Sanity:`, error);
      }
    }

    return {
      region: fallbackReg,
      results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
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

    if (isSanityConfigured) {
      try {
        const res = await sanityFetch<{
          author: Author | null;
          total: number;
          items: Article[];
        }>({
          query: AUTHOR_WITH_ARTICLES_QUERY,
          params: { slug, start, end },
          tags: [`author:${slug}`, "article"],
          revalidate: 300,
        });
        if (res?.author) {
          const total = res.total ?? res.items.length;
          return {
            author: res.author,
            results: {
              items: res.items.map(normalizeArticle),
              total,
              page: safePage,
              pageSize,
              totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
          };
        }
      } catch (error) {
        console.error(`[CMS] Failed to fetch author "${slug}" from Sanity:`, error);
      }
    }

    if (slug === DEFAULT_DESK_AUTHOR.slug) {
      return {
        author: DEFAULT_DESK_AUTHOR,
        results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
      };
    }

    return {
      author: null,
      results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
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

  if (!isSanityConfigured) {
    return { items: [], normalizedQuery };
  }

  try {
    if (normalizedQuery) {
      const items = await sanityFetch<Article[]>({
        query: SEARCH_ARTICLES_QUERY,
        params: {
          term: `*${normalizedQuery}*`,
          category: categorySlug,
        },
        revalidate: 30,
      });
      return {
        items: Array.isArray(items) ? items.map(normalizeArticle) : [],
        normalizedQuery,
      };
    }

    const latest = await sanityFetch<Article[]>({
      query: LATEST_ARTICLES_QUERY,
      params: { category: categorySlug },
      revalidate: 30,
    });
    return {
      items: Array.isArray(latest) ? latest.map(normalizeArticle) : [],
      normalizedQuery: "",
    };
  } catch (error) {
    console.error("[CMS] Search failed on Sanity:", error);
    return { items: [], normalizedQuery };
  }
}

export const getRecent48hArticles = cache(async (): Promise<Article[]> => {
  if (!isSanityConfigured) return [];
  const cutoffDate = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const cutoffIso = cutoffDate.toISOString();

  try {
    const items = await sanityFetch<Article[]>({
      query: RECENT_48H_ARTICLES_QUERY,
      params: { cutoffIso },
      tags: ["news-sitemap", "article"],
      revalidate: 60,
    });
    return Array.isArray(items) ? items.slice(0, 1000).map(normalizeArticle) : [];
  } catch (error) {
    console.error("[CMS] Failed to fetch 48h articles from Sanity:", error);
    return [];
  }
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
    if (!isSanityConfigured) return [];

    try {
      const items = await sanityFetch<
        Array<{
          slug_en: string;
          category_slug: string;
          updated_at: string;
          published_at: string;
        }>
      >({
        query: ALL_ARCHIVE_SLUGS_QUERY,
        tags: ["sitemap", "article"],
        revalidate: 300,
      });
      return Array.isArray(items) ? items : [];
    } catch (error) {
      console.error("[CMS] Failed to fetch archive slugs from Sanity:", error);
      return [];
    }
  }
);

export const getAllCategories = cache(async (): Promise<CategoryOrRegion[]> => {
  if (isSanityConfigured) {
    try {
      const items = await sanityFetch<CategoryOrRegion[]>({
        query: CATEGORIES_LIST_QUERY,
        tags: ["category", "homepage"],
        revalidate: 300,
      });
      if (items && items.length > 0) return items;
    } catch (error) {
      console.error("[CMS] Failed to fetch categories from Sanity:", error);
    }
  }
  return DEFAULT_CATEGORIES;
});

export const getAllRegions = cache(async (): Promise<CategoryOrRegion[]> => {
  if (isSanityConfigured) {
    try {
      const items = await sanityFetch<CategoryOrRegion[]>({
        query: REGIONS_LIST_QUERY,
        tags: ["region", "homepage"],
        revalidate: 300,
      });
      if (items && items.length > 0) return items;
    } catch (error) {
      console.error("[CMS] Failed to fetch regions from Sanity:", error);
    }
  }
  return DEFAULT_REGIONS;
});

export const getAllAuthors = cache(async (): Promise<Author[]> => {
  if (!isSanityConfigured) return [];

  try {
    const items = await sanityFetch<Author[]>({
      query: AUTHORS_LIST_QUERY,
      tags: ["author"],
      revalidate: 300,
    });
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("[CMS] Failed to fetch authors from Sanity:", error);
    return [];
  }
});
