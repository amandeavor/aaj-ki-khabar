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
import {
  CmsUpstreamError,
  isDraftPreviewActive,
  sanityFetch,
} from "@/lib/sanity/client";
import { isSanityConfigured } from "@/lib/sanity/env";
import {
  ALL_ARCHIVE_SLUGS_QUERY,
  ALL_PAGE_SLUGS_QUERY,
  ARTICLE_BY_PREV_SLUG_QUERY,
  ARTICLE_BY_SLUG_QUERY,
  ARTICLES_BY_CATEGORY_QUERY,
  ARTICLES_BY_REGION_QUERY,
  AUTHOR_WITH_ARTICLES_QUERY,
  AUTHORS_LIST_QUERY,
  BREAKING_TICKER_QUERY,
  CATEGORIES_LIST_QUERY,
  HOMEPAGE_QUERY,
  LATEST_ARTICLES_QUERY,
  PAGE_BY_SLUG_QUERY,
  PREVIEW_ARTICLE_BY_SLUG_QUERY,
  PREVIEW_HOMEPAGE_QUERY,
  PREVIEW_PAGE_BY_SLUG_QUERY,
  RECENT_48H_ARTICLES_QUERY,
  REDIRECT_BY_PATH_QUERY,
  REGIONS_LIST_QUERY,
  RELATED_ARTICLES_QUERY,
  SEARCH_ARTICLES_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/lib/sanity/queries";
import {
  buildNavHref,
  getArticlePath,
  getArticleSectionSlug,
  isValidHttpOrRelativeUrl,
  normalizeUrlPath,
} from "@/lib/urls";
import type {
  Article,
  Author,
  BreakingTicker,
  CategoryOrRegion,
  CmsPage,
  HomepageCategoryModuleConfig,
  HomepageData,
  HomepageSectionConfig,
  NavIconType,
  NavMenuItem,
  NavTargetType,
  PaginatedArticlesResult,
  RedirectRule,
  SiteSettings,
} from "@/types/cms";

const PAGE_SIZE_DEFAULT = 9;
const DEFAULT_CATEGORY: CategoryOrRegion = DEFAULT_CATEGORIES[0];

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  { key: "hero", section_type: "hero", enabled: true, presentation: "default" },
  { key: "regional", section_type: "regional", enabled: true, presentation: "default", max_items: 4 },
  { key: "trending", section_type: "trending", enabled: true, presentation: "default", max_items: 4 },
  { key: "categories", section_type: "categories", enabled: true, presentation: "default" },
  { key: "opinion", section_type: "opinion", enabled: true, presentation: "default", max_items: 3 },
];

export const DEFAULT_POLICY_LINKS: NavMenuItem[] = [
  { key: "about", label_hi: "About Us", target_type: "page", href: "/about" },
  { key: "contact", label_hi: "Contact", target_type: "page", href: "/contact" },
  { key: "editorial-policy", label_hi: "Editorial Policy", target_type: "page", href: "/editorial-policy" },
  { key: "corrections-policy", label_hi: "Corrections Policy", target_type: "page", href: "/corrections-policy" },
  { key: "grievance-officer", label_hi: "Grievance Officer", target_type: "page", href: "/grievance-officer" },
  { key: "privacy-policy", label_hi: "Privacy Policy", target_type: "page", href: "/privacy-policy" },
  { key: "terms", label_hi: "Terms of Use", target_type: "page", href: "/terms" },
  { key: "disclaimer", label_hi: "Disclaimer", target_type: "page", href: "/disclaimer" },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  featured_lead_id: null,
  featured_lead: null,
  supporting_leads: [],
  trending_articles: [],
  show_breaking_ticker: true,
  show_latest_wire: true,
  show_regional_section: true,
  show_trending_section: true,
  show_opinion_section: true,
  homepage_sections: DEFAULT_HOMEPAGE_SECTIONS,
  homepage_category_modules: [],
  default_region: DEFAULT_REGIONS[0],
  opinion_section_title_hi: "संपादकीय एवं विश्लेषण",
  opinion_more_label_hi: "सभी विश्लेषण",
  opinion_more_href: "/category/politics",
  site_title_hi: "ताज़ा समाचार",
  site_tagline_en: "Taaza Samachar",
  site_logo_url: "",
  default_seo_title: "",
  default_seo_description: "",
  default_og_image_url: "",
  header_nav_categories: [],
  header_menu_items: [],
  mobile_bottom_nav: [
    { key: "home", label_hi: "होम", target_type: "home", href: "/", icon: "home" },
    { key: "india", label_hi: "देश", target_type: "category", href: "/category/india", icon: "news" },
    { key: "state", label_hi: "शहर", target_type: "region", href: "/state/uttarakhand", icon: "state" },
    { key: "search", label_hi: "खोज", target_type: "search", href: "/search", icon: "search" },
  ],
  footer_sections_links: DEFAULT_CATEGORIES.map((c) => ({
    key: c.id,
    label_hi: c.name_hi,
    target_type: "category" as const,
    href: `/category/${c.slug_en}`,
  })),
  footer_policy_links: DEFAULT_POLICY_LINKS,
  footer_about_hi: "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल।",
  contact_email: "",
  contact_phone: "",
  office_address: "",
  grievance_officer_name: "",
  grievance_officer_email: "",
  whatsapp_url: "",
  youtube_url: "",
  x_url: "",
  article_layout: {
    style: "sidebar",
    show_highlights: true,
    show_share_bar: true,
    show_related: true,
    show_latest_sidebar: true,
    show_author_bio: true,
  },
  archive_layout: {
    style: "grid",
    posts_per_page: 9,
    show_description: true,
  },
};

/**
 * Fetches from Sanity and throws CmsUpstreamError on upstream failures
 * so outages are never disguised as intentionally empty results or 404s.
 */
async function fetchSanityStrict<T>(
  label: string,
  options: Parameters<typeof sanityFetch<T>>[0]
): Promise<T | null> {
  if (!isSanityConfigured) return null;
  try {
    return await sanityFetch<T>(options);
  } catch (error) {
    console.error(`[CMS] Upstream error fetching ${label}:`, error);
    throw new CmsUpstreamError(label, error);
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

interface RawNavLink {
  key?: string;
  label_hi?: string;
  target_type?: NavTargetType;
  icon?: NavIconType;
  category_slug?: string | null;
  region_slug?: string | null;
  page_slug?: string | null;
  external_url?: string | null;
}

function normalizeNavItems(
  rawItems: RawNavLink[] | undefined,
  fallback: NavMenuItem[]
): NavMenuItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return fallback;
  }

  const normalized = rawItems
    .filter((item) => Boolean(item?.label_hi?.trim()))
    .map((item, idx) => {
      const targetType: NavTargetType = item.target_type || "category";
      let href = buildNavHref({
        target_type: targetType,
        category_slug: item.category_slug,
        region_slug: item.region_slug,
        page_slug: item.page_slug,
        external_url: item.external_url,
      });
      if (targetType === "external" && !isValidHttpOrRelativeUrl(href)) {
        href = "/";
      }
      return {
        key: item.key || `nav-${idx}`,
        label_hi: item.label_hi!.trim(),
        target_type: targetType,
        href,
        section: targetType === "category" ? item.category_slug || undefined : undefined,
        icon: item.icon,
      };
    });

  return normalized.length > 0 ? normalized : fallback;
}

function ensureRequiredPolicyLinks(items: NavMenuItem[]): NavMenuItem[] {
  const seen = new Set(items.map((item) => item.href));
  const combined = [...items];
  for (const required of DEFAULT_POLICY_LINKS) {
    if (!seen.has(required.href)) {
      combined.push(required);
    }
  }
  return combined;
}

function isArticlePubliclyEligible(
  raw: Article | null | undefined,
  inPreview: boolean
): raw is Article {
  if (!raw || !raw.id || !raw.title_hi) return false;
  if (inPreview) {
    return raw.status !== "archived";
  }
  const status = raw.status || "published";
  if (status !== "published") return false;
  if (raw.published_at) {
    const pubMs = new Date(raw.published_at).getTime();
    if (!Number.isNaN(pubMs) && pubMs > Date.now()) {
      return false;
    }
  }
  return true;
}

function normalizeArticle(raw: Article): Article {
  const title = raw.title_hi?.trim() || "ताज़ा समाचार";
  const category = raw.category?.slug_en ? raw.category : DEFAULT_CATEGORY;
  const author = raw.author?.slug ? raw.author : DEFAULT_DESK_AUTHOR;
  const slug = raw.slug_en?.trim() || generateHinglishSlug(title) || raw.id;
  const sectionSlug = raw.section_slug?.trim() || category.slug_en;
  const nowIso = new Date().toISOString();

  return {
    ...raw,
    title_hi: title,
    summary_hi: raw.summary_hi?.trim() || title,
    highlights_hi: Array.isArray(raw.highlights_hi)
      ? raw.highlights_hi.filter(Boolean)
      : [],
    slug_en: slug,
    section_slug: sectionSlug,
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
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((t) => Boolean(t?.name_hi?.trim()))
      : [],
    author_id: raw.author_id || author.id,
    author,
    status: raw.status || "published",
    is_breaking: Boolean(raw.is_breaking),
    is_breaking_bulletin: Boolean(raw.is_breaking_bulletin),
    is_opinion: Boolean(raw.is_opinion),
    published_at: raw.published_at || nowIso,
    updated_at: raw.updated_at || raw.published_at || nowIso,
    seo_title: raw.seo_title?.trim() || title,
    seo_description: raw.seo_description?.trim() || raw.summary_hi?.trim() || title,
    canonical_url: raw.canonical_url?.trim() || "",
  };
}

interface RawSiteSettings extends Omit<
  Partial<SiteSettings>,
  | "header_menu_items"
  | "mobile_bottom_nav"
  | "footer_sections_links"
  | "footer_policy_links"
> {
  header_menu_items?: RawNavLink[];
  mobile_bottom_nav?: RawNavLink[];
  footer_sections_links?: RawNavLink[];
  footer_policy_links?: RawNavLink[];
  opinion_more_target?: {
    _type?: string;
    kind?: string;
    slug?: string;
  } | null;
}

function normalizeSiteSettings(
  raw?: RawSiteSettings | null,
  inPreview = false
): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;

  const defaultRegion = raw.default_region?.slug_en
    ? raw.default_region
    : DEFAULT_REGIONS[0];

  const headerCategories = Array.isArray(raw.header_nav_categories)
    ? raw.header_nav_categories.filter((c) => Boolean(c?.slug_en))
    : [];

  const defaultHeaderMenu: NavMenuItem[] =
    headerCategories.length > 0
      ? [
          { key: "home", label_hi: "होम", target_type: "home", href: "/" },
          ...headerCategories.map((cat) => ({
            key: cat.id,
            label_hi: cat.name_hi,
            target_type: "category" as const,
            href: `/category/${cat.slug_en}`,
            section: cat.slug_en,
          })),
          {
            key: "region",
            label_hi: "राज्य / शहर",
            target_type: "region",
            href: `/state/${defaultRegion.slug_en}`,
          },
        ]
      : [
          { key: "home", label_hi: "होम", target_type: "home", href: "/" },
          ...DEFAULT_CATEGORIES.slice(0, 1).map((cat) => ({
            key: cat.id,
            label_hi: cat.name_hi,
            target_type: "category" as const,
            href: `/category/${cat.slug_en}`,
            section: cat.slug_en,
          })),
          {
            key: "region",
            label_hi: "राज्य / शहर",
            target_type: "region" as const,
            href: `/state/${defaultRegion.slug_en}`,
          },
          ...DEFAULT_CATEGORIES.slice(1).map((cat) => ({
            key: cat.id,
            label_hi: cat.name_hi,
            target_type: "category" as const,
            href: `/category/${cat.slug_en}`,
            section: cat.slug_en,
          })),
        ];

  const defaultMobileNav: NavMenuItem[] = [
    { key: "home", label_hi: "होम", target_type: "home", href: "/", icon: "home" },
    { key: "india", label_hi: "देश", target_type: "category", href: "/category/india", icon: "news" },
    {
      key: "region",
      label_hi: defaultRegion.name_hi || "शहर",
      target_type: "region",
      href: `/state/${defaultRegion.slug_en}`,
      icon: "state",
    },
    { key: "search", label_hi: "खोज", target_type: "search", href: "/search", icon: "search" },
  ];

  const configuredSections = Array.isArray(raw.homepage_sections)
    ? raw.homepage_sections.filter((s) => Boolean(s?.section_type))
    : [];

  const homepageSections: HomepageSectionConfig[] =
    configuredSections.length > 0
      ? configuredSections.map((s, idx) => ({
          key: s.key || `${s.section_type}-${idx}`,
          section_type: s.section_type,
          enabled: s.enabled ?? true,
          title_hi: s.title_hi?.trim() || undefined,
          latest_title_hi: s.latest_title_hi?.trim() || undefined,
          presentation: s.presentation || "default",
          max_items: s.max_items,
        }))
      : [
          { key: "hero", section_type: "hero", enabled: true, presentation: "default" },
          {
            key: "regional",
            section_type: "regional",
            enabled: raw.show_regional_section ?? true,
            presentation: "default",
            max_items: 4,
          },
          {
            key: "trending",
            section_type: "trending",
            enabled: raw.show_trending_section ?? true,
            presentation: "default",
            max_items: 4,
          },
          { key: "categories", section_type: "categories", enabled: true, presentation: "default" },
          {
            key: "opinion",
            section_type: "opinion",
            enabled: raw.show_opinion_section ?? true,
            presentation: "default",
            max_items: 3,
          },
        ];

  let opinionMoreHref = "/category/politics";
  if (raw.opinion_more_target?.slug) {
    if (raw.opinion_more_target._type === "page") {
      opinionMoreHref = `/${raw.opinion_more_target.slug}`;
    } else if (raw.opinion_more_target.kind === "region") {
      opinionMoreHref = `/state/${raw.opinion_more_target.slug}`;
    } else {
      opinionMoreHref = `/category/${raw.opinion_more_target.slug}`;
    }
  }

  const featuredLead = isArticlePubliclyEligible(raw.featured_lead, inPreview)
    ? normalizeArticle(raw.featured_lead)
    : null;

  const supportingLeads = Array.isArray(raw.supporting_leads)
    ? raw.supporting_leads
        .filter((a) => isArticlePubliclyEligible(a, inPreview))
        .map(normalizeArticle)
    : [];

  const trendingArticles = Array.isArray(raw.trending_articles)
    ? raw.trending_articles
        .filter((a) => isArticlePubliclyEligible(a, inPreview))
        .map(normalizeArticle)
    : [];

  const footerPolicyRaw = normalizeNavItems(raw.footer_policy_links, DEFAULT_POLICY_LINKS);

  return {
    featured_lead_id: featuredLead?.id ?? null,
    featured_lead: featuredLead,
    supporting_leads: supportingLeads,
    trending_articles: trendingArticles,
    show_breaking_ticker: raw.show_breaking_ticker ?? true,
    show_latest_wire: raw.show_latest_wire ?? true,
    show_regional_section: raw.show_regional_section ?? true,
    show_trending_section: raw.show_trending_section ?? true,
    show_opinion_section: raw.show_opinion_section ?? true,
    homepage_sections: homepageSections,
    homepage_category_modules: Array.isArray(raw.homepage_category_modules)
      ? raw.homepage_category_modules.filter((m) => Boolean(m?.category?.slug_en))
      : [],
    default_region: defaultRegion,
    opinion_section_title_hi:
      homepageSections.find((s) => s.section_type === "opinion")?.title_hi ||
      "संपादकीय एवं विश्लेषण",
    opinion_more_label_hi: raw.opinion_more_label_hi?.trim() || "सभी विश्लेषण",
    opinion_more_href: opinionMoreHref,
    site_title_hi: raw.site_title_hi?.trim() || DEFAULT_SITE_SETTINGS.site_title_hi,
    site_tagline_en:
      raw.site_tagline_en?.trim() || DEFAULT_SITE_SETTINGS.site_tagline_en,
    site_logo_url: raw.site_logo_url?.trim() || "",
    default_seo_title: raw.default_seo_title?.trim() || "",
    default_seo_description: raw.default_seo_description?.trim() || "",
    default_og_image_url: raw.default_og_image_url?.trim() || "",
    header_nav_categories: headerCategories,
    header_menu_items: normalizeNavItems(raw.header_menu_items, defaultHeaderMenu),
    mobile_bottom_nav: normalizeNavItems(raw.mobile_bottom_nav, defaultMobileNav),
    footer_sections_links: normalizeNavItems(
      raw.footer_sections_links,
      DEFAULT_SITE_SETTINGS.footer_sections_links
    ),
    footer_policy_links: ensureRequiredPolicyLinks(footerPolicyRaw),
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
    article_layout: {
      style: raw.article_layout?.style === "centered" ? "centered" : "sidebar",
      show_highlights: raw.article_layout?.show_highlights ?? true,
      show_share_bar: raw.article_layout?.show_share_bar ?? true,
      show_related: raw.article_layout?.show_related ?? true,
      show_latest_sidebar: raw.article_layout?.show_latest_sidebar ?? true,
      show_author_bio: raw.article_layout?.show_author_bio ?? true,
    },
    archive_layout: {
      style: raw.archive_layout?.style === "list" ? "list" : "grid",
      posts_per_page: Math.min(24, Math.max(3, raw.archive_layout?.posts_per_page ?? 9)),
      show_description: raw.archive_layout?.show_description ?? true,
    },
  };
}

interface RawBreakingTicker extends BreakingTicker {
  linked_article?: {
    id: string;
    title_hi?: string;
    slug_en?: string;
    section_slug?: string;
    status?: string;
    published_at?: string;
  } | null;
}

function resolveBreakingTicker(
  raw: RawBreakingTicker | null | undefined,
  showTicker: boolean,
  inPreview: boolean
): BreakingTicker | null {
  if (!showTicker || !raw) return null;
  const activeState = raw.status ? raw.status === "active" : Boolean(raw.is_breaking);
  if (!activeState || !raw.is_breaking) return null;

  if (raw.expires_at) {
    const expiresAt = new Date(raw.expires_at).getTime();
    if (Number.isNaN(expiresAt) || expiresAt <= Date.now()) {
      return null;
    }
  }

  const standaloneHeadline = raw.text_hi?.trim() || "";
  const linked = raw.linked_article;

  const isLinkedAvailable = Boolean(
    linked &&
      (inPreview
        ? linked.status !== "archived"
        : (linked.status || "published") === "published" &&
          (!linked.published_at || new Date(linked.published_at).getTime() <= Date.now()))
  );

  // If the alert depended on the linked story for its headline and the story is unavailable, clear the alert.
  if (!standaloneHeadline && !isLinkedAvailable) {
    return null;
  }

  const headline = standaloneHeadline || linked?.title_hi?.trim() || "";
  if (!headline) return null;

  const linkedUrl =
    isLinkedAvailable && linked?.slug_en
      ? getArticlePath({
          slug_en: linked.slug_en,
          section_slug: linked.section_slug,
          category: { slug_en: linked.section_slug || "india" } as CategoryOrRegion,
        })
      : null;

  return {
    id: raw.id,
    text_hi: headline,
    source_mode: raw.source_mode,
    status: raw.status,
    linked_article_id: isLinkedAvailable ? linked?.id ?? null : null,
    linked_article_url: linkedUrl,
    linked_article_available: isLinkedAvailable,
    expires_at: raw.expires_at,
    started_at: raw.started_at,
    priority: raw.priority,
    is_breaking: true,
  };
}

function buildCategoryModules(
  categoriesWithArticles: Array<CategoryOrRegion & { articles?: Article[] }>,
  customModules: HomepageCategoryModuleConfig[] = []
) {
  const bySlug = new Map(
    categoriesWithArticles.map((c) => [
      c.slug_en,
      (c.articles ?? []).map(normalizeArticle),
    ])
  );

  const sourceList =
    customModules.length > 0
      ? customModules.map((mod, idx) => ({
          key: `${mod.category.slug_en}-${idx}`,
          slug: mod.category.slug_en,
          title: mod.title_hi?.trim() || mod.category.name_hi,
          maxItems: Math.max(1, mod.max_items ?? 4),
          presentation: (mod.presentation === "grid" ? "grid" : "featured_split") as
            | "featured_split"
            | "grid",
        }))
      : (categoriesWithArticles.length > 0
          ? categoriesWithArticles
          : DEFAULT_CATEGORIES
        ).map((cat) => ({
          key: cat.slug_en,
          slug: cat.slug_en,
          title: cat.name_hi,
          maxItems: 4,
          presentation: "featured_split" as const,
        }));

  return sourceList
    .map((cfg) => {
      const matched = bySlug.get(cfg.slug) ?? [];
      if (matched.length === 0) return null;
      return {
        key: cfg.key,
        title_hi: cfg.title,
        slug_en: cfg.slug,
        presentation: cfg.presentation,
        featured: matched[0],
        compact: matched.slice(1, cfg.maxItems),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const inPreview = await isDraftPreviewActive();
  const raw = await fetchSanityStrict<RawSiteSettings | null>("siteSettings", {
    query: SITE_SETTINGS_QUERY,
    tags: ["siteSettings", "homepage"],
    revalidate: 300,
  });
  return raw ? normalizeSiteSettings(raw, inPreview) : DEFAULT_SITE_SETTINGS;
});

export const getBreakingTickers = cache(async (): Promise<BreakingTicker[]> => {
  const inPreview = await isDraftPreviewActive();
  const res = await fetchSanityStrict<{
    show_breaking_ticker: boolean;
    tickers: RawBreakingTicker[] | null;
  }>("breakingTicker", {
    query: BREAKING_TICKER_QUERY,
    tags: ["breakingTicker", "siteSettings"],
    revalidate: 300,
    stega: false,
  });

  if (!res || !Array.isArray(res.tickers)) return [];
  return res.tickers
    .map((item) => resolveBreakingTicker(item, res.show_breaking_ticker, inPreview))
    .filter((item): item is BreakingTicker => item !== null);
});

export const getBreakingTicker = cache(async (): Promise<BreakingTicker | null> => {
  const tickers = await getBreakingTickers();
  return tickers[0] ?? null;
});

export const getHomepageData = cache(async (): Promise<HomepageData> => {
  const inPreview = await isDraftPreviewActive();
  const res = await fetchSanityStrict<{
    siteSettings: RawSiteSettings | null;
    breakingTicker: RawBreakingTicker | null;
    latestArticles: Article[];
    regions: Array<CategoryOrRegion & { articles?: Article[] }>;
    categories: Array<CategoryOrRegion & { articles?: Article[] }>;
    opinionArticles: Article[];
    fallbackTrending: Article[];
  }>("homepage", {
    query: inPreview ? PREVIEW_HOMEPAGE_QUERY : HOMEPAGE_QUERY,
    tags: ["homepage", "siteSettings", "article", "breakingTicker", "category", "region"],
    revalidate: 300,
  });

  const siteSettings = normalizeSiteSettings(res?.siteSettings, inPreview);
  const latest = (Array.isArray(res?.latestArticles) ? res.latestArticles : []).map(
    normalizeArticle
  );

  // Deduplicate lead + supporting stories and fill unused slots from newest eligible articles
  const primaryLead = siteSettings.featured_lead ?? latest[0] ?? null;
  const usedTopIds = new Set<string>(primaryLead ? [primaryLead.id] : []);

  const secondaryLeads: Article[] = [];
  for (const pick of siteSettings.supporting_leads) {
    if (!usedTopIds.has(pick.id) && secondaryLeads.length < 3) {
      usedTopIds.add(pick.id);
      secondaryLeads.push(pick);
    }
  }
  for (const art of latest) {
    if (secondaryLeads.length >= 3) break;
    if (!usedTopIds.has(art.id)) {
      usedTopIds.add(art.id);
      secondaryLeads.push(art);
    }
  }

  const regionalSectionCfg = siteSettings.homepage_sections.find(
    (s) => s.section_type === "regional"
  );
  const regionalLimit = Math.max(1, regionalSectionCfg?.max_items ?? 4);
  const rawRegions = res?.regions?.length ? res.regions : DEFAULT_REGIONS;
  // Put default_region first if configured
  const defaultRegionSlug = siteSettings.default_region?.slug_en;
  const orderedRegions = defaultRegionSlug
    ? [
        ...rawRegions.filter((r) => r.slug_en === defaultRegionSlug),
        ...rawRegions.filter((r) => r.slug_en !== defaultRegionSlug),
      ]
    : rawRegions;

  const regionalArticlesBySlug: Record<string, Article[]> = {};
  for (const region of orderedRegions) {
    const regionArticles = (
      "articles" in region && Array.isArray(region.articles) ? region.articles : []
    )
      .map(normalizeArticle)
      .slice(0, regionalLimit);
    regionalArticlesBySlug[region.slug_en] = regionArticles;
  }

  const trendingCfg = siteSettings.homepage_sections.find(
    (s) => s.section_type === "trending"
  );
  const trendingLimit = Math.max(1, trendingCfg?.max_items ?? 4);
  const curatedTrending: Article[] = [];
  const seenTrending = new Set<string>();
  for (const art of siteSettings.trending_articles) {
    if (!seenTrending.has(art.id)) {
      seenTrending.add(art.id);
      curatedTrending.push(art);
    }
  }
  const trendingStories =
    curatedTrending.length > 0
      ? curatedTrending.slice(0, trendingLimit)
      : (Array.isArray(res?.fallbackTrending) ? res.fallbackTrending : [])
          .map(normalizeArticle)
          .slice(0, trendingLimit);

  const opinionCfg = siteSettings.homepage_sections.find(
    (s) => s.section_type === "opinion"
  );
  const opinionLimit = Math.max(1, opinionCfg?.max_items ?? 3);

  return {
    siteSettings,
    breakingTicker: resolveBreakingTicker(
      res?.breakingTicker ?? null,
      siteSettings.show_breaking_ticker,
      inPreview
    ),
    primaryLead,
    secondaryLeads,
    latestWire: latest,
    regionalTabs: orderedRegions,
    regionalArticlesBySlug,
    trendingStories,
    categoryModules: buildCategoryModules(
      res?.categories ?? [],
      siteSettings.homepage_category_modules
    ),
    opinionAndExplainers: (Array.isArray(res?.opinionArticles)
      ? res.opinionArticles
      : []
    )
      .map(normalizeArticle)
      .slice(0, opinionLimit),
  };
});

export const getArticleBySlug = cache(
  async (
    slug: string,
    sectionOrCategorySlug?: string
  ): Promise<{ article: Article | null; canonicalMismatchPath?: string }> => {
    const inPreview = await isDraftPreviewActive();
    const raw = await fetchSanityStrict<Article | null>(`article "${slug}"`, {
      query: inPreview ? PREVIEW_ARTICLE_BY_SLUG_QUERY : ARTICLE_BY_SLUG_QUERY,
      params: { slug },
      tags: [`article:${slug}`, "article"],
      revalidate: 300,
    });
    if (!raw) return { article: null };

    const normalized = normalizeArticle(raw);
    const expectedSection = getArticleSectionSlug(normalized);
    if (sectionOrCategorySlug && expectedSection !== sectionOrCategorySlug) {
      return {
        article: null,
        canonicalMismatchPath: getArticlePath(normalized),
      };
    }
    return { article: normalized };
  }
);

export const getRedirectForPath = cache(
  async (path: string): Promise<RedirectRule | null> => {
    const normalized = normalizeUrlPath(path);
    const rule = await fetchSanityStrict<RedirectRule | null>(
      `redirect "${normalized}"`,
      {
        query: REDIRECT_BY_PATH_QUERY,
        params: { path: normalized },
        tags: ["redirect"],
        revalidate: 300,
        stega: false,
      }
    );
    return rule || null;
  }
);

export const getRedirectTargetByPreviousSlug = cache(
  async (slug: string): Promise<string | null> => {
    const hit = await fetchSanityStrict<{
      slug_en?: string;
      section_slug?: string;
    } | null>(`previous slug "${slug}"`, {
      query: ARTICLE_BY_PREV_SLUG_QUERY,
      params: { slug },
      tags: ["article", `article:${slug}`],
      revalidate: 300,
      stega: false,
    });
    if (!hit?.slug_en) return null;
    return `/${hit.section_slug || "india"}/${hit.slug_en}`;
  }
);

export const getRelatedArticles = cache(
  async (categorySlug: string, excludeSlug: string): Promise<Article[]> => {
    const items = await fetchSanityStrict<Article[]>("related articles", {
      query: RELATED_ARTICLES_QUERY,
      params: { categorySlug, excludeSlug },
      tags: [`category:${categorySlug}`, "article"],
      revalidate: 300,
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

    const res = await fetchSanityStrict<{
      category: CategoryOrRegion | null;
      total: number;
      items: Article[];
    }>(`category "${slug}"`, {
      query: ARTICLES_BY_CATEGORY_QUERY,
      params: { slug, start, end },
      tags: [`category:${slug}`, "article"],
      revalidate: 300,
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

    const res = await fetchSanityStrict<{
      region: CategoryOrRegion | null;
      total: number;
      items: Article[];
    }>(`region "${slug}"`, {
      query: ARTICLES_BY_REGION_QUERY,
      params: { slug, start, end },
      tags: [`region:${slug}`, "article"],
      revalidate: 300,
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

    const res = await fetchSanityStrict<{
      author: Author | null;
      total: number;
      items: Article[];
    }>(`author "${slug}"`, {
      query: AUTHOR_WITH_ARTICLES_QUERY,
      params: { slug, start, end },
      tags: [`author:${slug}`, "article"],
      revalidate: 300,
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
  const safeRaw = rawQuery
    .slice(0, 120)
    .replace(/[\u0000-\u001F\u007F*?]/g, " ")
    .trim();
  const safeCategory = /^[a-z0-9-]{0,64}$/.test(categorySlug)
    ? categorySlug
    : "";

  const normalizedQuery = normalizeHindiText(safeRaw).trim();
  const legacyCheck = detectLegacyHindiFont(normalizedQuery);
  if (legacyCheck.isLegacy) {
    return {
      items: [],
      normalizedQuery,
      legacyFontError: legacyCheck.reason,
    };
  }

  const items = normalizedQuery
    ? await fetchSanityStrict<Article[]>("search articles", {
        query: SEARCH_ARTICLES_QUERY,
        params: { term: `*${normalizedQuery}*`, category: safeCategory },
        revalidate: 0,
      })
    : await fetchSanityStrict<Article[]>("latest articles", {
        query: LATEST_ARTICLES_QUERY,
        params: { category: safeCategory },
        tags: ["article"],
        revalidate: 300,
      });

  return {
    items: Array.isArray(items) ? items.map(normalizeArticle) : [],
    normalizedQuery: normalizedQuery ? normalizedQuery : "",
  };
}

export const getRecent48hArticles = cache(async (): Promise<Article[]> => {
  const cutoffIso = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const items = await fetchSanityStrict<Article[]>("48h news sitemap articles", {
    query: RECENT_48H_ARTICLES_QUERY,
    params: { cutoffIso },
    tags: ["news-sitemap", "article"],
    revalidate: 300,
    stega: false,
    allowPreview: false,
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
    const items = await fetchSanityStrict<
      Array<{
        slug_en: string;
        category_slug: string;
        updated_at: string;
        published_at: string;
      }>
    >("archive slugs", {
      query: ALL_ARCHIVE_SLUGS_QUERY,
      tags: ["sitemap", "article"],
      revalidate: 300,
      stega: false,
      allowPreview: false,
    });
    return Array.isArray(items) ? items : [];
  }
);

export const getAllCategories = cache(async (): Promise<CategoryOrRegion[]> => {
  const items = await fetchSanityStrict<CategoryOrRegion[]>("categories", {
    query: CATEGORIES_LIST_QUERY,
    tags: ["category", "homepage"],
    revalidate: 300,
  });
  return items && items.length > 0 ? items : DEFAULT_CATEGORIES;
});

export const getAllRegions = cache(async (): Promise<CategoryOrRegion[]> => {
  const items = await fetchSanityStrict<CategoryOrRegion[]>("regions", {
    query: REGIONS_LIST_QUERY,
    tags: ["region", "homepage"],
    revalidate: 300,
  });
  return items && items.length > 0 ? items : DEFAULT_REGIONS;
});

export const getAllAuthors = cache(async (): Promise<Author[]> => {
  const items = await fetchSanityStrict<Author[]>("authors", {
    query: AUTHORS_LIST_QUERY,
    tags: ["author"],
    revalidate: 300,
  });
  return Array.isArray(items) ? items : [];
});

export const getCmsPageBySlug = cache(async (slug: string): Promise<CmsPage | null> => {
  const inPreview = await isDraftPreviewActive();
  const page = await fetchSanityStrict<CmsPage | null>(`page "${slug}"`, {
    query: inPreview ? PREVIEW_PAGE_BY_SLUG_QUERY : PAGE_BY_SLUG_QUERY,
    params: { slug },
    tags: [`page:${slug}`, "page"],
    revalidate: 300,
  });
  return page || null;
});

export const getAllPublishedPageSlugs = cache(
  async (): Promise<Array<{ slug_en: string; updated_at: string }>> => {
    const pages = await fetchSanityStrict<
      Array<{ slug_en: string; updated_at: string }>
    >("page slugs", {
      query: ALL_PAGE_SLUGS_QUERY,
      tags: ["sitemap", "page"],
      revalidate: 300,
      stega: false,
      allowPreview: false,
    });
    return Array.isArray(pages) ? pages : [];
  }
);
