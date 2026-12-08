export type ArticleStatus =
  | "draft"
  | "in_review"
  | "scheduled"
  | "published"
  | "archived";

export interface FeaturedImage {
  asset_url: string;
  alt_text_hi: string;
  caption_hi: string;
  credit: string;
  width?: number;
  height?: number;
}

export interface CategoryOrRegion {
  id: string;
  name_hi: string;
  archive_title_hi?: string;
  slug_en: string;
  kind: "category" | "region";
  parent_id?: string | null;
  seo_description?: string;
  display_order: number;
}

export interface AuthorSocialLinks {
  x?: string;
  linkedin?: string;
  facebook?: string;
}

export interface Author {
  id: string;
  name_hi: string;
  name_en: string;
  slug: string;
  avatar_url: string;
  designation_hi: string;
  bio_hi: string;
  email: string;
  social_links: AuthorSocialLinks;
}

export interface TagItem {
  id: string;
  name_hi: string;
  slug_en: string;
}

export interface PortableTextSpan {
  _type: "span";
  _key: string;
  text: string;
  marks?: string[];
}

export interface PortableTextMarkDef {
  _key: string;
  _type: "link" | "internalLink";
  href?: string;
  slug?: string;
  categorySlug?: string;
  sectionSlug?: string;
}

export interface PortableTextStandardBlock {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3" | "blockquote";
  children: PortableTextSpan[];
  markDefs?: PortableTextMarkDef[];
  listItem?: "bullet" | "number";
  level?: number;
}

export interface SocialEmbedBlock {
  _type: "socialEmbed";
  _key: string;
  platform: "youtube" | "x" | "instagram";
  url: string;
  title_hi: string;
}

export interface InlineImageBlock {
  _type: "image";
  _key: string;
  asset_url: string;
  alt_text_hi: string;
  caption_hi?: string;
  credit?: string;
}

export type ArticleBodyBlock =
  | PortableTextStandardBlock
  | SocialEmbedBlock
  | InlineImageBlock;

export interface Article {
  id: string;
  title_hi: string;
  summary_hi: string;
  highlights_hi: string[];
  slug_en: string;
  section_slug?: string;
  body: ArticleBodyBlock[];
  featured_image: FeaturedImage;
  category_id: string;
  subcategory_id?: string | null;
  region_id?: string | null;
  category: CategoryOrRegion;
  subcategory?: CategoryOrRegion | null;
  region?: CategoryOrRegion | null;
  tags: TagItem[];
  author_id: string;
  author: Author;
  status: ArticleStatus;
  is_breaking: boolean;
  is_breaking_bulletin?: boolean;
  is_live_blog?: boolean;
  published_at: string;
  updated_at: string;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  trending_rank?: number;
  is_opinion?: boolean;
}

export interface BreakingTicker {
  id: string;
  text_hi: string;
  source_mode?: "story" | "standalone";
  status?: "active" | "ended" | "superseded";
  linked_article_id?: string | null;
  linked_article_url?: string | null;
  linked_article_title?: string | null;
  linked_article_available?: boolean;
  expires_at: string;
  started_at?: string;
  ended_at?: string;
  priority: number;
  is_breaking: boolean;
}

export type NavTargetType =
  | "home"
  | "category"
  | "region"
  | "page"
  | "search"
  | "external";

export type NavIconType = "home" | "news" | "state" | "search" | "page" | "link";

export interface NavMenuItem {
  key: string;
  label_hi: string;
  target_type: NavTargetType;
  href: string;
  section?: string;
  icon?: NavIconType;
}

export type HomepageSectionType =
  | "hero"
  | "regional"
  | "trending"
  | "categories"
  | "opinion";

export interface HomepageSectionConfig {
  key: string;
  section_type: HomepageSectionType;
  enabled: boolean;
  title_hi?: string;
  latest_title_hi?: string;
  presentation?: string;
  max_items?: number;
}

export interface HomepageCategoryModuleConfig {
  title_hi?: string;
  category: CategoryOrRegion;
  max_items?: number;
  presentation?: "featured_split" | "grid";
}

export interface ArticleLayoutOptions {
  style: "sidebar" | "centered";
  show_highlights: boolean;
  show_share_bar: boolean;
  show_related: boolean;
  show_latest_sidebar: boolean;
  show_author_bio: boolean;
}

export interface ArchiveLayoutOptions {
  style: "grid" | "list";
  posts_per_page: number;
  show_description: boolean;
}

export interface CmsPage {
  id: string;
  title_hi: string;
  subtitle_hi: string;
  slug_en: string;
  body: ArticleBodyBlock[];
  last_updated_label: string;
  updated_at: string;
  seo_title: string;
  seo_description: string;
  status: "draft" | "published" | "archived";
}

export interface RedirectRule {
  id: string;
  from_path: string;
  to_path: string;
  permanent: boolean;
}

export interface SiteSettings {
  featured_lead_id?: string | null;
  featured_lead?: Article | null;
  supporting_leads: Article[];
  trending_articles: Article[];
  show_breaking_ticker: boolean;
  show_latest_wire: boolean;
  show_regional_section: boolean;
  show_trending_section: boolean;
  show_opinion_section: boolean;
  homepage_sections: HomepageSectionConfig[];
  homepage_category_modules: HomepageCategoryModuleConfig[];
  default_region?: CategoryOrRegion | null;
  opinion_section_title_hi: string;
  opinion_more_label_hi: string;
  opinion_more_href: string;
  site_title_hi: string;
  site_tagline_en: string;
  site_logo_url?: string;
  default_seo_title?: string;
  default_seo_description?: string;
  default_og_image_url?: string;
  header_nav_categories: CategoryOrRegion[];
  header_menu_items: NavMenuItem[];
  mobile_bottom_nav: NavMenuItem[];
  footer_sections_links: NavMenuItem[];
  footer_policy_links: NavMenuItem[];
  footer_about_hi: string;
  contact_email: string;
  contact_phone: string;
  office_address: string;
  grievance_officer_name: string;
  grievance_officer_email: string;
  whatsapp_url: string;
  youtube_url: string;
  x_url: string;
  article_layout: ArticleLayoutOptions;
  archive_layout: ArchiveLayoutOptions;
}

export interface HomepageData {
  siteSettings: SiteSettings;
  breakingTicker: BreakingTicker | null;
  primaryLead: Article | null;
  secondaryLeads: Article[];
  latestWire: Article[];
  regionalTabs: CategoryOrRegion[];
  regionalArticlesBySlug: Record<string, Article[]>;
  trendingStories: Article[];
  categoryModules: Array<{
    key: string;
    title_hi: string;
    slug_en: string;
    presentation: "featured_split" | "grid";
    featured: Article;
    compact: Article[];
  }>;
  opinionAndExplainers: Article[];
}

export interface PaginatedArticlesResult {
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
