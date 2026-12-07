import { defineQuery } from "next-sanity";

const PUBLISHED_ARTICLE_FILTER = /* groq */ `
  _type == "article" && status != "archived"
`;

const categoryProjection = /* groq */ `
  "id": _id,
  name_hi,
  "slug_en": slug_en.current,
  kind,
  "parent_id": parent_id._ref,
  seo_description,
  "display_order": coalesce(display_order, 1)
`;

const authorProjection = /* groq */ `
  "id": _id,
  name_hi,
  "name_en": coalesce(name_en, name_hi, "Editorial Desk"),
  "slug": coalesce(slug.current, _id),
  "avatar_url": coalesce(avatar_image.asset->url, avatar_url, "/images/author-placeholder.svg"),
  "designation_hi": coalesce(designation_hi, "संपादकीय डेस्क"),
  "bio_hi": coalesce(bio_hi, ""),
  "email": coalesce(email, ""),
  social_links {
    x,
    linkedin,
    facebook
  }
`;

const articleSummaryProjection = /* groq */ `
  "id": _id,
  title_hi,
  "summary_hi": coalesce(summary_hi, body[_type == "block"][0].children[0].text, ""),
  "highlights_hi": coalesce(highlights_hi, []),
  "slug_en": coalesce(slug_en.current, _id),
  featured_image {
    "asset_url": coalesce(image.asset->url, asset_url, "/images/news-placeholder.svg"),
    "alt_text_hi": coalesce(alt_text_hi, ^.title_hi, "समाचार चित्र"),
    "caption_hi": coalesce(caption_hi, ""),
    "credit": coalesce(credit, "")
  },
  "category_id": category_id._ref,
  "subcategory_id": subcategory_id._ref,
  "region_id": region_id._ref,
  "category": category_id->{ ${categoryProjection} },
  "subcategory": subcategory_id->{ ${categoryProjection} },
  "region": region_id->{ ${categoryProjection} },
  "tags": [],
  "author_id": author_id._ref,
  "author": author_id->{ ${authorProjection} },
  "status": coalesce(status, "published"),
  "is_breaking": coalesce(is_breaking, false),
  "is_live_blog": false,
  "is_opinion": coalesce(is_opinion, false),
  trending_rank,
  "published_at": coalesce(published_at, _createdAt),
  "updated_at": coalesce(updated_at, _updatedAt),
  "seo_title": coalesce(seo_title, title_hi, ""),
  "seo_description": coalesce(seo_description, summary_hi, ""),
  "canonical_url": ""
`;

const articleBodyProjection = /* groq */ `
  "body": coalesce(body[] {
    ...,
    _key,
    _type,
    _type == "image" => {
      _key,
      _type,
      "asset_url": coalesce(asset->url, asset_url, "/images/news-placeholder.svg"),
      "alt_text_hi": coalesce(alt_text_hi, "समाचार चित्र"),
      "caption_hi": coalesce(caption_hi, ""),
      "credit": coalesce(credit, "")
    },
    markDefs[] {
      ...,
      _key,
      _type == "internalLink" => {
        ...,
        "slug": coalesce(reference->slug_en.current, reference->_id),
        "categorySlug": coalesce(reference->category_id->slug_en.current, "india")
      }
    }
  }, [])
`;

const siteSettingsProjection = /* groq */ `
  "featured_lead_id": featured_lead._ref,
  "show_breaking_ticker": coalesce(show_breaking_ticker, true),
  "show_latest_wire": coalesce(show_latest_wire, true),
  "show_regional_section": coalesce(show_regional_section, true),
  "show_trending_section": coalesce(show_trending_section, true),
  "show_opinion_section": coalesce(show_opinion_section, true),
  "homepage_category_modules": coalesce(homepage_category_modules[] {
    title_hi,
    "max_items": coalesce(max_items, 4),
    "category": category_id->{ ${categoryProjection} }
  }, []),
  "site_title_hi": coalesce(site_title_hi, "ताज़ा समाचार"),
  "site_tagline_en": coalesce(site_tagline_en, "Taaza Samachar"),
  "header_nav_categories": coalesce(header_nav_categories[]->{ ${categoryProjection} }, []),
  "footer_about_hi": coalesce(footer_about_hi, "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल।"),
  "contact_email": coalesce(contact_email, ""),
  "contact_phone": coalesce(contact_phone, ""),
  "office_address": coalesce(office_address, ""),
  "grievance_officer_name": coalesce(grievance_officer_name, ""),
  "grievance_officer_email": coalesce(grievance_officer_email, ""),
  "whatsapp_url": coalesce(whatsapp_url, ""),
  "youtube_url": coalesce(youtube_url, ""),
  "x_url": coalesce(x_url, "")
`;

export const SITE_SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_id == "siteSettings"][0] {
    ${siteSettingsProjection}
  }
`);

export const HOMEPAGE_QUERY = defineQuery(/* groq */ `{
  "siteSettings": *[_id == "siteSettings"][0] {
    ${siteSettingsProjection}
  },
  "breakingTicker": *[_type == "breakingTicker" && is_breaking == true && (!defined(expires_at) || expires_at > now())] | order(priority asc, _updatedAt desc)[0] {
    "id": _id,
    text_hi,
    "linked_article_id": linked_article_id._ref,
    "linked_article_url": select(
      defined(linked_article_id) => "/" + coalesce(linked_article_id->category_id->slug_en.current, "india") + "/" + coalesce(linked_article_id->slug_en.current, linked_article_id->_id),
      null
    ),
    "expires_at": coalesce(expires_at, "2099-12-31T23:59:59.000Z"),
    "priority": coalesce(priority, 1),
    is_breaking
  },
  "articles": *[${PUBLISHED_ARTICLE_FILTER}] | order(coalesce(published_at, _createdAt) desc)[0...60] {
    ${articleSummaryProjection}
  },
  "regions": *[_type == "categoryOrRegion" && kind == "region"] | order(display_order asc) {
    ${categoryProjection}
  }
}`);

export const ARTICLE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER} && (slug_en.current == $slug || _id == $slug)][0] {
    ${articleSummaryProjection},
    ${articleBodyProjection}
  }
`);

export const RELATED_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER} && coalesce(category_id->slug_en.current, "india") == $categorySlug && coalesce(slug_en.current, _id) != $excludeSlug] | order(coalesce(published_at, _createdAt) desc)[0...4] {
    ${articleSummaryProjection}
  }
`);

export const ARTICLES_BY_CATEGORY_QUERY = defineQuery(/* groq */ `{
  "category": *[_type == "categoryOrRegion" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[${PUBLISHED_ARTICLE_FILTER} && (coalesce(category_id->slug_en.current, "india") == $slug || subcategory_id->slug_en.current == $slug)]),
  "items": *[${PUBLISHED_ARTICLE_FILTER} && (coalesce(category_id->slug_en.current, "india") == $slug || subcategory_id->slug_en.current == $slug)] | order(coalesce(published_at, _createdAt) desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const ARTICLES_BY_REGION_QUERY = defineQuery(/* groq */ `{
  "region": *[_type == "categoryOrRegion" && kind == "region" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[${PUBLISHED_ARTICLE_FILTER} && region_id->slug_en.current == $slug]),
  "items": *[${PUBLISHED_ARTICLE_FILTER} && region_id->slug_en.current == $slug] | order(coalesce(published_at, _createdAt) desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const AUTHOR_WITH_ARTICLES_QUERY = defineQuery(/* groq */ `{
  "author": *[_type == "author" && (slug.current == $slug || _id == $slug)][0] {
    ${authorProjection}
  },
  "total": count(*[${PUBLISHED_ARTICLE_FILTER} && (author_id->slug.current == $slug || author_id->_id == $slug)]),
  "items": *[${PUBLISHED_ARTICLE_FILTER} && (author_id->slug.current == $slug || author_id->_id == $slug)] | order(coalesce(published_at, _createdAt) desc)[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const SEARCH_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER} && ($category == "" || coalesce(category_id->slug_en.current, "india") == $category) && (title_hi match $term || summary_hi match $term || slug_en.current match $term)] | order(coalesce(published_at, _createdAt) desc)[0...24] {
    ${articleSummaryProjection}
  }
`);

export const LATEST_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER} && ($category == "" || coalesce(category_id->slug_en.current, "india") == $category)] | order(coalesce(published_at, _createdAt) desc)[0...24] {
    ${articleSummaryProjection}
  }
`);

export const RECENT_48H_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER} && coalesce(published_at, _createdAt) >= $cutoffIso] | order(coalesce(published_at, _createdAt) desc)[0...1000] {
    ${articleSummaryProjection}
  }
`);

export const ALL_ARCHIVE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[${PUBLISHED_ARTICLE_FILTER}] | order(coalesce(published_at, _createdAt) desc)[0...5000] {
    "slug_en": coalesce(slug_en.current, _id),
    "category_slug": coalesce(category_id->slug_en.current, "india"),
    "updated_at": coalesce(updated_at, _updatedAt),
    "published_at": coalesce(published_at, _createdAt)
  }
`);

export const CATEGORIES_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "categoryOrRegion" && kind == "category" && !defined(parent_id)] | order(display_order asc) {
    ${categoryProjection}
  }
`);

export const REGIONS_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "categoryOrRegion" && kind == "region"] | order(display_order asc) {
    ${categoryProjection}
  }
`);

export const AUTHORS_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "author"] | order(_createdAt asc) {
    ${authorProjection}
  }
`);
