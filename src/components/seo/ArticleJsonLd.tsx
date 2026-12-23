import { stegaClean } from "next-sanity";
import { SITE_CONFIG } from "@/config/site";
import { toISTIsoString } from "@/lib/hindi";
import { siteBaseUrl } from "@/lib/sanity/env";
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
    : `${siteBaseUrl}${cleanFeaturedUrl.startsWith("/") ? "" : "/"}${cleanFeaturedUrl}`;

  const logoAbs = publisherLogoUrl?.startsWith("http")
    ? stegaClean(publisherLogoUrl)
    : `${siteBaseUrl}${SITE_CONFIG.logoPath}`;

  const keywords = (article.tags ?? [])
    .map((t) => stegaClean(t.name_hi))
    .filter(Boolean);

  const authorAvatarRaw = stegaClean(article.author.avatar_url || "");
  const authorAvatarAbs =
    authorAvatarRaw && authorAvatarRaw !== "/images/author-placeholder.svg"
      ? authorAvatarRaw.startsWith("http")
        ? authorAvatarRaw
        : `${siteBaseUrl}${authorAvatarRaw.startsWith("/") ? "" : "/"}${authorAvatarRaw}`
      : "";

  const authorSameAs = [
    article.author.social_links?.x,
    article.author.social_links?.linkedin,
    article.author.social_links?.facebook,
  ]
    .map((u) => stegaClean(u || "").trim())
    .filter(Boolean);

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
    ...(keywords.length > 0 ? { keywords: keywords.join(", ") } : {}),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1"],
    },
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
      url: `${siteBaseUrl}/author/${stegaClean(article.author.slug)}`,
      ...(authorAvatarAbs ? { image: authorAvatarAbs } : {}),
      ...(authorSameAs.length > 0 ? { sameAs: authorSameAs } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: stegaClean(publisherName),
      url: siteBaseUrl,
      logo: {
        "@type": "ImageObject",
        url: logoAbs,
      },
      publishingPrinciples: `${siteBaseUrl}/editorial-policy`,
      correctionsPolicy: `${siteBaseUrl}/corrections-policy`,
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
        item: siteBaseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: stegaClean(article.category.name_hi),
        item: `${siteBaseUrl}/category/${stegaClean(article.category.slug_en)}`,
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
