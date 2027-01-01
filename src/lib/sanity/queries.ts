import { defineQuery } from "next-sanity";

export const PUBLIC_ARTICLE_FILTER = /* groq */ `
  _type == "article" && coalesce(status, "published") == "published" && (!defined(published_at) || published_at <= now())
`;

export const PREVIEW_ARTICLE_FILTER = /* groq */ `
  _type == "article" && coalesce(status, "draft") != "archived"
`;

const ARTICLE_ORDER = /* groq */ `
  order(coalesce(published_at, _createdAt) desc, _createdAt desc, _id desc)
`;

const categoryProjection = /* groq */ `
  "id": _id,
  name_hi,
  archive_title_hi,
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

const articleCardProjection = /* groq */ `
  "id": _id,
  title_hi,
  "summary_hi": coalesce(summary_hi, array::join(body[_type == "block"][0].children[].text, ""), ""),
  "slug_en": coalesce(slug_en.current, _id),
  "section_slug": coalesce(section_slug, category_id->slug_en.current, "india"),
  featured_image {
    "asset_url": coalesce(image.asset->url, asset_url, "/images/news-placeholder.svg"),
    "alt_text_hi": coalesce(alt_text_hi, ^.title_hi, "समाचार चित्र")
  },
  "category": category_id->{ "id": _id, name_hi, "slug_en": slug_en.current, kind },
  "region": region_id->{ "id": _id, name_hi, "slug_en": slug_en.current, kind },
  "author": author_id->{ "id": _id, name_hi, "slug": coalesce(slug.current, _id) },
  "status": coalesce(status, "published"),
  "is_breaking": coalesce(is_breaking, false),
  "is_breaking_bulletin": coalesce(is_breaking_bulletin, false),
  "is_live_blog": false,
  "is_opinion": coalesce(is_opinion, false),
  "published_at": coalesce(published_at, _createdAt),
  "updated_at": coalesce(updated_at, _updatedAt)
`;

const articleSummaryProjection = /* groq */ `
  "id": _id,
  title_hi,
  "summary_hi": coalesce(summary_hi, array::join(body[_type == "block"][0].children[].text, ""), ""),
  "highlights_hi": coalesce(highlights_hi, []),
  "slug_en": coalesce(slug_en.current, _id),
  "section_slug": coalesce(section_slug, category_id->slug_en.current, "india"),
  featured_image {
    "asset_url": coalesce(image.asset->url, asset_url, "/images/news-placeholder.svg"),
    "width": image.asset->metadata.dimensions.width,
    "height": image.asset->metadata.dimensions.height,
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
  "tags": coalesce(tags[]->{
    "id": _id,
    name_hi,
    "slug_en": coalesce(slug_en.current, _id)
  }, []),
  "author_id": author_id._ref,
  "author": author_id->{ ${authorProjection} },
  "status": coalesce(status, "published"),
  "is_breaking": coalesce(is_breaking, false),
  "is_breaking_bulletin": coalesce(is_breaking_bulletin, false),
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
        "sectionSlug": coalesce(reference->section_slug, reference->category_id->slug_en.current, "india"),
        "categorySlug": coalesce(reference->category_id->slug_en.current, "india"),
        "available": defined(reference) && coalesce(reference->status, "published") == "published" && (!defined(reference->published_at) || reference->published_at <= now())
      }
    }
  }, [])
`;

const navLinkProjection = /* groq */ `
  "key": _key,
  label_hi,
  target_type,
  icon,
  "category_slug": category_ref->slug_en.current,
  "region_slug": region_ref->slug_en.current,
  "page_slug": page_ref->slug_en.current,
  external_url
`;

const siteSettingsProjection = /* groq */ `
  "featured_lead_id": featured_lead._ref,
  "featured_lead": featured_lead->{ ${articleCardProjection} },
  "supporting_leads": coalesce(supporting_leads[]->{ ${articleCardProjection} }, []),
  "trending_articles": coalesce(trending_articles[]->{ ${articleCardProjection} }, []),
  "show_breaking_ticker": coalesce(show_breaking_ticker, true),
  "show_latest_wire": coalesce(show_latest_wire, true),
  "show_regional_section": coalesce(show_regional_section, true),
  "show_trending_section": coalesce(show_trending_section, true),
  "show_opinion_section": coalesce(show_opinion_section, true),
  "homepage_sections": coalesce(homepage_sections[] {
    "key": _key,
    section_type,
    "enabled": coalesce(enabled, true),
    title_hi,
    latest_title_hi,
    "presentation": coalesce(presentation, "default"),
    max_items
  }, []),
  "homepage_category_modules": coalesce(homepage_category_modules[] {
    title_hi,
    "max_items": coalesce(max_items, 4),
    "presentation": coalesce(presentation, "featured_split"),
    "category": category_id->{ ${categoryProjection} }
  }, []),
  "default_region": default_region->{ ${categoryProjection} },
  "opinion_more_label_hi": coalesce(opinion_more_label_hi, "सभी विश्लेषण"),
  "opinion_more_target": opinion_more_target->{
    _type,
    kind,
    "slug": slug_en.current
  },
  "site_title_hi": coalesce(site_title_hi, "ताज़ा समाचार"),
  "site_tagline_en": coalesce(site_tagline_en, "Taaza Samachar"),
  "site_logo_url": site_logo.asset->url,
  "default_seo_title": coalesce(default_seo_title, ""),
  "default_seo_description": coalesce(default_seo_description, ""),
  "default_og_image_url": default_og_image.asset->url,
  "header_nav_categories": coalesce(header_nav_categories[]->{ ${categoryProjection} }, []),
  "header_menu_items": coalesce(header_menu_items[] { ${navLinkProjection} }, []),
  "mobile_bottom_nav": coalesce(mobile_bottom_nav[] { ${navLinkProjection} }, []),
  "footer_sections_links": coalesce(footer_sections_links[] { ${navLinkProjection} }, []),
  "footer_policy_links": coalesce(footer_policy_links[] { ${navLinkProjection} }, []),
  "footer_about_hi": coalesce(footer_about_hi, "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल।"),
  "contact_email": coalesce(contact_email, ""),
  "contact_phone": coalesce(contact_phone, ""),
  "office_address": coalesce(office_address, ""),
  "grievance_officer_name": coalesce(grievance_officer_name, ""),
  "grievance_officer_email": coalesce(grievance_officer_email, ""),
  "whatsapp_url": coalesce(whatsapp_url, ""),
  "youtube_url": coalesce(youtube_url, ""),
  "x_url": coalesce(x_url, ""),
  article_layout {
    "style": coalesce(style, "sidebar"),
    "show_highlights": coalesce(show_highlights, true),
    "show_share_bar": coalesce(show_share_bar, true),
    "show_related": coalesce(show_related, true),
    "show_latest_sidebar": coalesce(show_latest_sidebar, true),
    "show_author_bio": coalesce(show_author_bio, true)
  },
  archive_layout {
    "style": coalesce(style, "grid"),
    "posts_per_page": coalesce(posts_per_page, 9),
    "show_description": coalesce(show_description, true)
  }
`;

export const SITE_SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_id == "siteSettings"][0] {
    ${siteSettingsProjection}
  }
`);

export const BREAKING_TICKER_QUERY = defineQuery(/* groq */ `{
  "show_breaking_ticker": coalesce(*[_id == "siteSettings"][0].show_breaking_ticker, true),
  "tickers": *[_type == "breakingTicker" && coalesce(status, select(is_breaking == true => "active", "ended")) == "active" && is_breaking == true && (!defined(expires_at) || expires_at > now())] | order(coalesce(started_at, _updatedAt) desc, priority asc)[0...10] {
    "id": _id,
    text_hi,
    "source_mode": coalesce(source_mode, select(defined(linked_article_id) => "story", "standalone")),
    "status": coalesce(status, "active"),
    "linked_article_id": linked_article_id._ref,
    "linked_article": linked_article_id->{
      "id": _id,
      title_hi,
      "slug_en": coalesce(slug_en.current, _id),
      "section_slug": coalesce(section_slug, category_id->slug_en.current, "india"),
      "status": coalesce(status, "published"),
      "published_at": coalesce(published_at, _createdAt)
    },
    "expires_at": coalesce(expires_at, "2099-12-31T23:59:59.000Z"),
    "started_at": coalesce(started_at, _createdAt),
    "priority": coalesce(priority, 1),
    is_breaking
  }
}`);

function buildHomepageQuery(articleFilter: string) {
  return /* groq */ `{
    "siteSettings": *[_id == "siteSettings"][0] {
      ${siteSettingsProjection}
    },
    "breakingTicker": *[_type == "breakingTicker" && coalesce(status, select(is_breaking == true => "active", "ended")) == "active" && is_breaking == true && (!defined(expires_at) || expires_at > now())] | order(coalesce(started_at, _updatedAt) desc, priority asc)[0] {
      "id": _id,
      text_hi,
      "source_mode": coalesce(source_mode, select(defined(linked_article_id) => "story", "standalone")),
      "status": coalesce(status, "active"),
      "linked_article_id": linked_article_id._ref,
      "linked_article": linked_article_id->{
        "id": _id,
        title_hi,
        "slug_en": coalesce(slug_en.current, _id),
        "section_slug": coalesce(section_slug, category_id->slug_en.current, "india"),
        "status": coalesce(status, "published"),
        "published_at": coalesce(published_at, _createdAt)
      },
      "expires_at": coalesce(expires_at, "2099-12-31T23:59:59.000Z"),
      "started_at": coalesce(started_at, _createdAt),
      "priority": coalesce(priority, 1),
      is_breaking
    },
    "latestArticles": *[${articleFilter}] | ${ARTICLE_ORDER}[0...16] {
      ${articleCardProjection}
    },
    "regions": *[_type == "categoryOrRegion" && kind == "region" && !defined(parent_id)] | order(display_order asc, name_hi asc) {
      ${categoryProjection},
      "articles": *[${articleFilter} && (region_id._ref == ^._id || region_id->parent_id._ref == ^._id)] | ${ARTICLE_ORDER}[0...6] {
        ${articleCardProjection}
      }
    },
    "categories": *[_type == "categoryOrRegion" && kind == "category" && !defined(parent_id)] | order(display_order asc, name_hi asc) {
      ${categoryProjection},
      "articles": *[${articleFilter} && (category_id._ref == ^._id || subcategory_id._ref == ^._id)] | ${ARTICLE_ORDER}[0...8] {
        ${articleCardProjection}
      }
    },
    "opinionArticles": *[${articleFilter} && is_opinion == true] | ${ARTICLE_ORDER}[0...6] {
      ${articleCardProjection}
    },
    "fallbackTrending": *[${articleFilter} && defined(trending_rank)] | order(trending_rank asc, coalesce(published_at, _createdAt) desc, _id desc)[0...4] {
      ${articleCardProjection}
    }
  }`;
}

export const HOMEPAGE_QUERY = defineQuery(buildHomepageQuery(PUBLIC_ARTICLE_FILTER));
export const PREVIEW_HOMEPAGE_QUERY = defineQuery(buildHomepageQuery(PREVIEW_ARTICLE_FILTER));

export const ARTICLE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && (slug_en.current == $slug || _id == $slug)][0] {
    ${articleSummaryProjection},
    ${articleBodyProjection}
  }
`);

export const PREVIEW_ARTICLE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[${PREVIEW_ARTICLE_FILTER} && (slug_en.current == $slug || _id == $slug)][0] {
    ${articleSummaryProjection},
    ${articleBodyProjection}
  }
`);

export const RELATED_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && coalesce(category_id->slug_en.current, "india") == $categorySlug && coalesce(slug_en.current, _id) != $excludeSlug] | ${ARTICLE_ORDER}[0...4] {
    ${articleSummaryProjection}
  }
`);

export const ARTICLES_BY_CATEGORY_QUERY = defineQuery(/* groq */ `{
  "category": *[_type == "categoryOrRegion" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[${PUBLIC_ARTICLE_FILTER} && (coalesce(category_id->slug_en.current, "india") == $slug || subcategory_id->slug_en.current == $slug)]),
  "items": *[${PUBLIC_ARTICLE_FILTER} && (coalesce(category_id->slug_en.current, "india") == $slug || subcategory_id->slug_en.current == $slug)] | ${ARTICLE_ORDER}[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const ARTICLES_BY_REGION_QUERY = defineQuery(/* groq */ `{
  "region": *[_type == "categoryOrRegion" && kind == "region" && slug_en.current == $slug][0] {
    ${categoryProjection}
  },
  "total": count(*[${PUBLIC_ARTICLE_FILTER} && (region_id->slug_en.current == $slug || region_id->parent_id->slug_en.current == $slug)]),
  "items": *[${PUBLIC_ARTICLE_FILTER} && (region_id->slug_en.current == $slug || region_id->parent_id->slug_en.current == $slug)] | ${ARTICLE_ORDER}[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const AUTHOR_WITH_ARTICLES_QUERY = defineQuery(/* groq */ `{
  "author": *[_type == "author" && (slug.current == $slug || _id == $slug)][0] {
    ${authorProjection}
  },
  "total": count(*[${PUBLIC_ARTICLE_FILTER} && (author_id->slug.current == $slug || author_id->_id == $slug)]),
  "items": *[${PUBLIC_ARTICLE_FILTER} && (author_id->slug.current == $slug || author_id->_id == $slug)] | ${ARTICLE_ORDER}[$start...$end] {
    ${articleSummaryProjection}
  }
}`);

export const SEARCH_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && ($category == "" || coalesce(category_id->slug_en.current, "india") == $category) && (title_hi match $term || summary_hi match $term || slug_en.current match $term)] | ${ARTICLE_ORDER}[0...24] {
    ${articleSummaryProjection}
  }
`);

export const LATEST_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && ($category == "" || coalesce(category_id->slug_en.current, "india") == $category)] | ${ARTICLE_ORDER}[0...24] {
    ${articleSummaryProjection}
  }
`);

export const RECENT_48H_ARTICLES_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && coalesce(published_at, _createdAt) >= $cutoffIso] | ${ARTICLE_ORDER}[0...1000] {
    ${articleSummaryProjection}
  }
`);

export const ALL_ARCHIVE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER}] | ${ARTICLE_ORDER}[0...5000] {
    "slug_en": coalesce(slug_en.current, _id),
    "category_slug": coalesce(section_slug, category_id->slug_en.current, "india"),
    "updated_at": coalesce(updated_at, _updatedAt),
    "published_at": coalesce(published_at, _createdAt)
  }
`);

export const CATEGORIES_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "categoryOrRegion" && kind == "category" && !defined(parent_id)] | order(display_order asc, name_hi asc) {
    ${categoryProjection}
  }
`);

export const REGIONS_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "categoryOrRegion" && kind == "region"] | order(display_order asc, name_hi asc) {
    ${categoryProjection}
  }
`);

export const AUTHORS_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "author"] | order(_createdAt asc) {
    ${authorProjection}
  }
`);

export const PAGE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug_en.current == $slug && coalesce(status, "published") == "published"][0] {
    "id": _id,
    title_hi,
    "subtitle_hi": coalesce(subtitle_hi, ""),
    "slug_en": slug_en.current,
    "body": coalesce(body[], []),
    "last_updated_label": coalesce(last_updated_label, ""),
    "updated_at": _updatedAt,
    "seo_title": coalesce(seo_title, title_hi, ""),
    "seo_description": coalesce(seo_description, subtitle_hi, ""),
    "status": coalesce(status, "published")
  }
`);

export const PREVIEW_PAGE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && slug_en.current == $slug && coalesce(status, "draft") != "archived"][0] {
    "id": _id,
    title_hi,
    "subtitle_hi": coalesce(subtitle_hi, ""),
    "slug_en": slug_en.current,
    "body": coalesce(body[], []),
    "last_updated_label": coalesce(last_updated_label, ""),
    "updated_at": _updatedAt,
    "seo_title": coalesce(seo_title, title_hi, ""),
    "seo_description": coalesce(seo_description, subtitle_hi, ""),
    "status": coalesce(status, "draft")
  }
`);

export const ALL_PAGE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "page" && coalesce(status, "published") == "published" && defined(slug_en.current)] | order(_updatedAt desc) {
    "slug_en": slug_en.current,
    "updated_at": _updatedAt
  }
`);

export const REDIRECT_BY_PATH_QUERY = defineQuery(/* groq */ `
  *[_type == "redirect" && lower(from_path) == $path][0] {
    "id": _id,
    from_path,
    to_path,
    "permanent": coalesce(permanent, true)
  }
`);

export const ARTICLE_BY_PREV_SLUG_QUERY = defineQuery(/* groq */ `
  *[${PUBLIC_ARTICLE_FILTER} && $slug in previous_slugs][0] {
    "slug_en": coalesce(slug_en.current, _id),
    "section_slug": coalesce(section_slug, category_id->slug_en.current, "india")
  }
`);
