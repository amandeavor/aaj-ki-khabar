import { stegaClean } from "next-sanity";
import { SITE_CONFIG } from "@/config/site";
import { toISTIsoString } from "@/lib/hindi";
import type { Article } from "@/types/cms";

interface ArticleJsonLdProps {
  article: Article;
  canonicalUrl: string;
  publisherName?: string;
  publisherLogoUrl?: string;
}

export function ArticleJsonLd({
  article,
  canonicalUrl,
  publisherName = SITE_CONFIG.nameHi,
  publisherLogoUrl,
}: ArticleJsonLdProps) {
  const cleanFeaturedUrl = stegaClean(article.featured_image.asset_url);
  const featuredImageAbs = cleanFeaturedUrl.startsWith("http")
    ? cleanFeaturedUrl
    : `${SITE_CONFIG.baseUrl}${cleanFeaturedUrl.startsWith("/") ? "" : "/"}${cleanFeaturedUrl}`;

  const logoAbs = publisherLogoUrl?.startsWith("http")
    ? stegaClean(publisherLogoUrl)
    : `${SITE_CONFIG.baseUrl}${SITE_CONFIG.logoPath}`;

  const newsArticle = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: stegaClean(article.title_hi),
    description: stegaClean(article.summary_hi),
    articleSection: stegaClean(article.category.name_hi),
    isAccessibleForFree: true,
    image: [
      {
        "@type": "ImageObject",
        url: featuredImageAbs,
      },
    ],
    datePublished: toISTIsoString(article.published_at),
    dateModified: toISTIsoString(article.updated_at),
    inLanguage: "hi-IN",
    author: {
      "@type": "Person",
      name: stegaClean(article.author.name_hi),
      jobTitle: stegaClean(article.author.designation_hi),
      url: `${SITE_CONFIG.baseUrl}/author/${stegaClean(article.author.slug)}`,
    },
    publisher: {
      "@type": "Organization",
      name: stegaClean(publisherName),
      url: SITE_CONFIG.baseUrl,
      logo: {
        "@type": "ImageObject",
        url: logoAbs,
      },
    },
  };

  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "होम",
        item: SITE_CONFIG.baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: stegaClean(article.category.name_hi),
        item: `${SITE_CONFIG.baseUrl}/category/${stegaClean(article.category.slug_en)}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: stegaClean(article.title_hi),
        item: canonicalUrl,
      },
    ],
  };

  const safeJson = (obj: unknown) => JSON.stringify(obj).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJson(newsArticle) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJson(breadcrumbList) }}
      />
    </>
  );
}
