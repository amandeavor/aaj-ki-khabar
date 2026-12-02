import { defineQuery } from "next-sanity";

const categoryProjection = /* groq */ `
  "id": _id,
  name_hi,
  "slug_en": slug_en.current,
  kind,
  "parent_id": parent_id._ref,
  seo_description,
  display_order
`;

const authorProjection = /* groq */ `
  "id": _id,
  name_hi,
  name_en,
  "slug": slug.current,
  "avatar_url": coalesce(avatar_image.asset->url, avatar_url, "/images/author-placeholder.svg"),
  designation_hi,
  bio_hi,
  email,
  social_links {
    x,
    linkedin,
    facebook
  }
`;

const articleSummaryProjection = /* groq */ `
  "id": _id,
  title_hi,
  summary_hi,
  highlights_hi,
  "slug_en": slug_en.current,
  featured_image {
    "asset_url": coalesce(image.asset->url, asset_url, "/images/news-placeholder.svg"),
    alt_text_hi,
    caption_hi,
    credit
  },
  "category_id": category_id._ref,
  "subcategory_id": subcategory_id._ref,
  "region_id": region_id._ref,
  "category": category_id->{ ${categoryProjection} },
  "subcategory": subcategory_id->{ ${categoryProjection} },
  "region": region_id->{ ${categoryProjection} },
  "tags": tags[]->{ "id": _id, name_hi, "slug_en": slug_en.current },
  "author_id": author_id._ref,
  "author": author_id->{ ${authorProjection} },
  status,
  is_breaking,
  is_live_blog,
  is_opinion,
  trending_rank,
  published_at,
  updated_at,
  seo_title,
  seo_description,
  canonical_url
`;

const articleBodyProjection = /* groq */ `
  body[] {
    ...,
    _key,
    _type,
    _type == "image" => {
      _key,
      _type,
      "asset_url": coalesce(asset->url, asset_url, "/images/news-placeholder.svg"),
      alt_text_hi,
      caption_hi,
      credit
    },
    _type == "readAlso" => {
      _key,
      _type,
      label_hi,
      "article": article->{
        "id": _id,
        title_hi,
        "slug_en": slug_en.current,
        "category_slug": category_id->slug_en.current
      }
    },
    markDefs[] {
      ...,
      _key,
      _type == "internalLink" => {
        ...,
        "slug": reference->slug_en.current,
        "categorySlug": reference->category_id->slug_en.current
      }
    }
  }
`;

export const HOMEPAGE_QUERY = defineQuery(/* groq */ `{
  "breakingTicker": *[_type == "breakingTicker" && is_breaking == true && expires_at > now()] | order(priority asc, _updatedAt desc)[0] {
    "id": _id,
    text_hi,
    "linked_article_id": linked_article_id._ref,
    "linked_article_url": "/" + linked_article_id->category_id->slug_en.current + "/" + linked_article_id->slug_en.current,
    expires_at,
    priority,
    is_breaking
  },
  "articles": *[_type == "article" && status == "published"] | order(published_at desc)[0...60] {
    ${articleSummaryProjection}
  },
  "regions": *[_type == "categoryOrRegion" && kind == "region"] | order(display_order asc) {
    ${categoryProjection}
  },
  "adSlots": *[_type == "adSlot" && is_active == true] {
    "id": _id,
    slot_key,
    ad_code,
    min_height_desktop,
    min_height_mobile,
    is_active
  }
}`);

export const ARTICLE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && status == "published" && slug_en.current == $slug][0] {
    ${articleSummaryProjection},
    ${articleBodyProjection},
    "live_updates": *[_type == "liveUpdate" && article_id._ref == ^._id] | order(is_pinned desc, timestamp_ist desc) {
      "id": _id,
      "article_id": article_id._ref,
      timestamp_ist,
      headline_hi,
      body[] { ..., _key, _type },
      is_pinned
    }
  }
`);

export const RELATED_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && status == "published" && category_id->slug_en.current == $categorySlug && slug_en.current != $excludeSlug] | order(published_at desc)[0...4] {
    ${articleSummaryProjection}
  }
`);

export const ARTICLES_BY_CATEGORY_QUERY = defineQuery(/* groq */ `{
  "category": *[_type == "categoryOrRegion" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[_type == "article" && status == "published" && (category_id->slug_en.current == $slug || subcategory_id->slug_en.current == $slug)]),
  "items": *[_type == "article" && status == "published" && (category_id->slug_en.current == $slug || subcategory_id->slug_en.current == $slug)] | order(published_at desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const ARTICLES_BY_REGION_QUERY = defineQuery(/* groq */ `{
  "region": *[_type == "categoryOrRegion" && kind == "region" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[_type == "article" && status == "published" && region_id->slug_en.current == $slug]),
  "items": *[_type == "article" && status == "published" && region_id->slug_en.current == $slug] | order(published_at desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const AUTHOR_WITH_ARTICLES_QUERY = defineQuery(/* groq */ `{
  "author": *[_type == "author" && slug.current == $slug][0] {
    ${authorProjection}
  },
  "total": count(*[_type == "article" && status == "published" && author_id->slug.current == $slug]),
  "items": *[_type == "article" && status == "published" && author_id->slug.current == $slug] | order(published_at desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const SEARCH_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && status == "published" && ($category == "" || category_id->slug_en.current == $category) && (title_hi match $term || summary_hi match $term || slug_en.current match $term)] | order(published_at desc)[0...24] {
    ${articleSummaryProjection}
  }
`);

export const RECENT_48H_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && status == "published" && published_at >= $cutoffIso] | order(published_at desc)[0...1000] {
    ${articleSummaryProjection}
  }
`);

export const ALL_ARCHIVE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "article" && status == "published"] | order(published_at desc)[0...5000] {
    "slug_en": slug_en.current,
    "category_slug": category_id->slug_en.current,
    updated_at,
    published_at
  }
`);
