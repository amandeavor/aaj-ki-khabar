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

export interface ReadAlsoBlock {
  _type: "readAlso";
  _key: string;
  label_hi?: string;
  article: {
    id: string;
    title_hi: string;
    slug_en: string;
    category_slug: string;
  };
}

export interface FactCheckBlock {
  _type: "factCheck";
  _key: string;
  verdict_hi: string;
  claim_hi: string;
  truth_hi: string;
}

export interface SocialEmbedBlock {
  _type: "socialEmbed";
  _key: string;
  platform: "youtube" | "x" | "instagram";
  url: string;
  title_hi: string;
}

export interface InlineAdBlock {
  _type: "inlineAd";
  _key: string;
  slot_key: string;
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
  | ReadAlsoBlock
  | FactCheckBlock
  | SocialEmbedBlock
  | InlineAdBlock
  | InlineImageBlock;

export interface LiveUpdate {
  id: string;
  article_id: string;
  timestamp_ist: string;
  headline_hi: string;
  body: ArticleBodyBlock[];
  is_pinned: boolean;
}

export interface Article {
  id: string;
  title_hi: string;
  summary_hi: string;
  highlights_hi: string[];
  slug_en: string;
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
  is_live_blog: boolean;
  published_at: string;
  updated_at: string;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  trending_rank?: number;
  is_opinion?: boolean;
  live_updates?: LiveUpdate[];
}

export interface BreakingTicker {
  id: string;
  text_hi: string;
  linked_article_id?: string | null;
  linked_article_url?: string | null;
  expires_at: string;
  priority: number;
  is_breaking: boolean;
}

export interface AdSlot {
  id: string;
  slot_key: string;
  ad_code: string;
  min_height_desktop: number;
  min_height_mobile: number;
  is_active: boolean;
}

export interface VisualStoryItem {
  id: string;
  title_hi: string;
  slug_en: string;
  category_hi: string;
  cover_image_url: string;
  slides_count: number;
  published_at: string;
}

export interface VideoReportItem {
  id: string;
  title_hi: string;
  slug_en: string;
  duration_label: string;
  thumbnail_url: string;
  youtube_url: string;
  category_hi: string;
  published_at: string;
}

export interface HomepageData {
  breakingTicker: BreakingTicker | null;
  primaryLead: Article;
  secondaryLeads: Article[];
  latestWire: Article[];
  regionalTabs: CategoryOrRegion[];
  regionalArticlesBySlug: Record<string, Article[]>;
  trendingStories: Article[];
  categoryModules: Array<{
    key: string;
    title_hi: string;
    slug_en: string;
    featured: Article;
    compact: Article[];
  }>;
  visualStories: VisualStoryItem[];
  videoReports: VideoReportItem[];
  opinionAndExplainers: Article[];
  adSlots: Record<string, AdSlot>;
}

export interface PaginatedArticlesResult {
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
