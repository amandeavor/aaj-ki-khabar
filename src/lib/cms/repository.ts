import { cache } from "react";
import {
  SEED_AD_SLOTS,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_BREAKING_TICKER,
  SEED_CATEGORIES,
  SEED_REGIONS,
  SEED_VIDEO_REPORTS,
  SEED_VISUAL_STORIES,
} from "@/data/seed";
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
  AUTHOR_WITH_ARTICLES_QUERY,
  HOMEPAGE_QUERY,
  RECENT_48H_ARTICLES_QUERY,
  RELATED_ARTICLES_QUERY,
  SEARCH_ARTICLES_QUERY,
} from "@/lib/sanity/queries";
import type {
  AdSlot,
  Article,
  Author,
  BreakingTicker,
  CategoryOrRegion,
  HomepageData,
  PaginatedArticlesResult,
} from "@/types/cms";

const PAGE_SIZE_DEFAULT = 10;

function isTickerActive(ticker: BreakingTicker | null | undefined): ticker is BreakingTicker {
  if (!ticker || !ticker.is_breaking) return false;
  const expiresAt = new Date(ticker.expires_at).getTime();
  return !Number.isNaN(expiresAt) && expiresAt > Date.now();
}

function buildCategoryModules(articles: Article[]) {
  const definitions = [
    {
      key: "india-politics",
      title_hi: "देश और राजनीति",
      slug_en: "india",
      matchSlugs: new Set(["india", "politics"]),
    },
    {
      key: "sports",
      title_hi: "खेल",
      slug_en: "sports",
      matchSlugs: new Set(["sports"]),
    },
    {
      key: "business-tech",
      title_hi: "बिज़नेस और टेक",
      slug_en: "business",
      matchSlugs: new Set(["business", "tech"]),
    },
  ];

  return definitions
    .map((def) => {
      const matched = articles.filter((a) => def.matchSlugs.has(a.category.slug_en));
      if (matched.length === 0) return null;
      return {
        key: def.key,
        title_hi: def.title_hi,
        slug_en: def.slug_en,
        featured: matched[0],
        compact: matched.slice(1, 4),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);
}

function buildHomepageFromArticles(params: {
  breakingTicker: BreakingTicker | null;
  articles: Article[];
  regions: CategoryOrRegion[];
  adSlots: Record<string, AdSlot>;
}): HomepageData {
  const sorted = [...params.articles].sort(
    (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
  );

  const primaryLead = sorted[0];
  const secondaryLeads = sorted.slice(1, 4);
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

  const opinionAndExplainers = sorted
    .filter((a) => a.is_opinion)
    .slice(0, 3);

  return {
    breakingTicker: isTickerActive(params.breakingTicker)
      ? params.breakingTicker
      : null,
    primaryLead,
    secondaryLeads,
    latestWire,
    regionalTabs: params.regions,
    regionalArticlesBySlug,
    trendingStories,
    categoryModules: buildCategoryModules(sorted),
    visualStories: SEED_VISUAL_STORIES,
    videoReports: SEED_VIDEO_REPORTS,
    opinionAndExplainers:
      opinionAndExplainers.length > 0 ? opinionAndExplainers : sorted.slice(0, 2),
    adSlots: { ...SEED_AD_SLOTS, ...params.adSlots },
  };
}

export const getHomepageData = cache(async (): Promise<HomepageData> => {
  if (isSanityConfigured) {
    try {
      const res = await sanityFetch<{
        breakingTicker: BreakingTicker | null;
        articles: Article[];
        regions: CategoryOrRegion[];
        adSlots: AdSlot[];
      }>({
        query: HOMEPAGE_QUERY,
        tags: ["homepage", "article", "breakingTicker", "adSlot"],
        revalidate: 60,
      });

      if (res && Array.isArray(res.articles) && res.articles.length > 0) {
        const adSlotsRecord = Object.fromEntries(
          (res.adSlots ?? []).map((slot) => [slot.slot_key, slot])
        );
        return buildHomepageFromArticles({
          breakingTicker: res.breakingTicker,
          articles: res.articles,
          regions: res.regions?.length ? res.regions : SEED_REGIONS,
          adSlots: adSlotsRecord,
        });
      }
    } catch (error) {
      console.error("[CMS] Failed to fetch homepage from Sanity, falling back to seed:", error);
    }
  }

  return buildHomepageFromArticles({
    breakingTicker: SEED_BREAKING_TICKER,
    articles: SEED_ARTICLES,
    regions: SEED_REGIONS,
    adSlots: SEED_AD_SLOTS,
  });
});

export const getBreakingTicker = cache(async (): Promise<BreakingTicker | null> => {
  const data = await getHomepageData();
  return data.breakingTicker;
});

export const getArticleBySlug = cache(
  async (slug: string, categorySlug?: string): Promise<Article | null> => {
    if (isSanityConfigured) {
      try {
        const article = await sanityFetch<Article | null>({
          query: ARTICLE_BY_SLUG_QUERY,
          params: { slug },
          tags: [`article:${slug}`, "article"],
          revalidate: 3600,
        });
        if (article) {
          if (categorySlug && article.category?.slug_en !== categorySlug) {
            return null;
          }
          return article;
        }
      } catch (error) {
        console.error(`[CMS] Failed to fetch article "${slug}" from Sanity:`, error);
      }
    }

    const found = SEED_ARTICLES.find((a) => a.slug_en === slug);
    if (!found) return null;
    if (categorySlug && found.category.slug_en !== categorySlug) {
      return null;
    }
    return found;
  }
);

export const getRelatedArticles = cache(
  async (categorySlug: string, excludeSlug: string): Promise<Article[]> => {
    if (isSanityConfigured) {
      try {
        const items = await sanityFetch<Article[]>({
          query: RELATED_ARTICLES_QUERY,
          params: { categorySlug, excludeSlug },
          tags: [`category:${categorySlug}`, "article"],
          revalidate: 300,
        });
        if (items && items.length > 0) return items;
      } catch (error) {
        console.error("[CMS] Failed to fetch related articles from Sanity:", error);
      }
    }

    const sameCat = SEED_ARTICLES.filter(
      (a) => a.category.slug_en === categorySlug && a.slug_en !== excludeSlug
    );
    if (sameCat.length >= 4) return sameCat.slice(0, 4);

    const others = SEED_ARTICLES.filter(
      (a) => a.slug_en !== excludeSlug && a.category.slug_en !== categorySlug
    );
    return [...sameCat, ...others].slice(0, 4);
  }
);

export const getArticlesByCategory = cache(
  async (
    slug: string,
    page = 1,
    pageSize = PAGE_SIZE_DEFAULT
  ): Promise<{ category: CategoryOrRegion | null; results: PaginatedArticlesResult }> => {
    const safePage = Math.max(1, page);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;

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
        if (res?.category) {
          const total = res.total ?? res.items.length;
          return {
            category: res.category,
            results: {
              items: res.items,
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

    const category = SEED_CATEGORIES.find((c) => c.slug_en === slug) ?? null;
    if (!category) {
      return {
        category: null,
        results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
      };
    }

    const filtered = SEED_ARTICLES.filter(
      (a) => a.category.slug_en === slug || a.subcategory?.slug_en === slug
    ).sort(
      (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );

    const total = filtered.length;
    return {
      category,
      results: {
        items: filtered.slice(start, end),
        total,
        page: safePage,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    };
  }
);

export const getArticlesByRegion = cache(
  async (
    slug: string,
    page = 1,
    pageSize = PAGE_SIZE_DEFAULT
  ): Promise<{ region: CategoryOrRegion | null; results: PaginatedArticlesResult }> => {
    const safePage = Math.max(1, page);
    const start = (safePage - 1) * pageSize;
    const end = start + pageSize;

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
        if (res?.region) {
          const total = res.total ?? res.items.length;
          return {
            region: res.region,
            results: {
              items: res.items,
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

    const region = SEED_REGIONS.find((r) => r.slug_en === slug) ?? null;
    if (!region) {
      return {
        region: null,
        results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
      };
    }

    const filtered = SEED_ARTICLES.filter(
      (a) => a.region?.slug_en === slug
    ).sort(
      (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );

    const total = filtered.length;
    return {
      region,
      results: {
        items: filtered.slice(start, end),
        total,
        page: safePage,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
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
              items: res.items,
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

    const author = SEED_AUTHORS.find((a) => a.slug === slug) ?? null;
    if (!author) {
      return {
        author: null,
        results: { items: [], total: 0, page: safePage, pageSize, totalPages: 1 },
      };
    }

    const filtered = SEED_ARTICLES.filter((a) => a.author.slug === slug).sort(
      (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );

    const total = filtered.length;
    return {
      author,
      results: {
        items: filtered.slice(start, end),
        total,
        page: safePage,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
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

  if (!normalizedQuery && !categorySlug) {
    const homepage = await getHomepageData();
    return {
      items: homepage.latestWire.length ? homepage.latestWire.slice(0, 12) : SEED_ARTICLES.slice(0, 12),
      normalizedQuery: "",
    };
  }

  if (isSanityConfigured && normalizedQuery) {
    try {
      const items = await sanityFetch<Article[]>({
        query: SEARCH_ARTICLES_QUERY,
        params: {
          term: `*${normalizedQuery}*`,
          category: categorySlug,
        },
        revalidate: 30,
      });
      if (items && items.length > 0) {
        return { items, normalizedQuery };
      }
    } catch (error) {
      console.error("[CMS] Search failed on Sanity, falling back to seed:", error);
    }
  }

  const queryLower = normalizedQuery.toLowerCase();
  const queryHinglish = generateHinglishSlug(normalizedQuery);

  const items = SEED_ARTICLES.filter((article) => {
    if (categorySlug && article.category.slug_en !== categorySlug) {
      return false;
    }
    if (!queryLower) return true;

    const haystack = [
      article.title_hi,
      article.summary_hi,
      article.slug_en,
      article.category.name_hi,
      article.category.slug_en,
      article.region?.name_hi ?? "",
      article.region?.slug_en ?? "",
      article.author.name_hi,
      article.author.name_en,
      generateHinglishSlug(article.title_hi),
      ...article.tags.map((t) => `${t.name_hi} ${t.slug_en}`),
    ]
      .join(" ")
      .toLowerCase();

    return (
      haystack.includes(queryLower) ||
      (queryHinglish.length >= 3 && haystack.includes(queryHinglish))
    );
  });

  return { items, normalizedQuery };
}

export const getRecent48hArticles = cache(async (): Promise<Article[]> => {
  const cutoffDate = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const cutoffIso = cutoffDate.toISOString();

  if (isSanityConfigured) {
    try {
      const items = await sanityFetch<Article[]>({
        query: RECENT_48H_ARTICLES_QUERY,
        params: { cutoffIso },
        tags: ["news-sitemap", "article"],
        revalidate: 60,
      });
      if (items && items.length > 0) {
        return items.slice(0, 1000);
      }
    } catch (error) {
      console.error("[CMS] Failed to fetch 48h articles from Sanity:", error);
    }
  }

  return SEED_ARTICLES.filter(
    (a) => new Date(a.published_at).getTime() >= cutoffDate.getTime()
  )
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
    .slice(0, 1000);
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
    if (isSanityConfigured) {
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
        if (items && items.length > 0) return items;
      } catch (error) {
        console.error("[CMS] Failed to fetch archive slugs from Sanity:", error);
      }
    }

    return SEED_ARTICLES.map((a) => ({
      slug_en: a.slug_en,
      category_slug: a.category.slug_en,
      updated_at: a.updated_at,
      published_at: a.published_at,
    }));
  }
);

export function getAllCategories(): CategoryOrRegion[] {
  return SEED_CATEGORIES.filter((c) => !c.parent_id);
}

export function getAllRegions(): CategoryOrRegion[] {
  return SEED_REGIONS;
}

export function getAllAuthors(): Author[] {
  return SEED_AUTHORS;
}

export function getAllVisualStories() {
  return SEED_VISUAL_STORIES;
}

export function getAllVideoReports() {
  return SEED_VIDEO_REPORTS;
}
