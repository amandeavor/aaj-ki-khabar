import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleShareBar } from "@/components/article/ArticleShareBar";
import { PostArticleFooter } from "@/components/article/PostArticleFooter";
import { ReadingProgressBar } from "@/components/article/ReadingProgressBar";
import { LatestNewsPanel } from "@/components/ui/LatestNewsPanel";
import { NewsImage } from "@/components/ui/NewsImage";
import {
  getAllArchiveSlugs,
  getArticleBySlug,
  getHomepageData,
  getRelatedArticles,
} from "@/lib/cms/repository";
import {
  estimateReadingTimeHi,
  formatExactIST,
  toISTIsoString,
} from "@/lib/hindi";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 15;

interface ArticlePageProps {
  params: Promise<{ category: string; slug: string }>;
}

function buildWhatsAppOgImageUrl(assetUrl: string): string {
  const absolute = assetUrl.startsWith("http")
    ? assetUrl
    : `${siteBaseUrl}${assetUrl.startsWith("/") ? "" : "/"}${assetUrl}`;
  try {
    const parsed = new URL(absolute);
    parsed.searchParams.set("w", "1200");
    parsed.searchParams.set("h", "630");
    parsed.searchParams.set("fm", "jpg");
    parsed.searchParams.set("q", "75");
    return parsed.toString();
  } catch {
    const separator = absolute.includes("?") ? "&" : "?";
    return `${absolute}${separator}w=1200&h=630&fm=jpg&q=75`;
  }
}

export async function generateStaticParams() {
  const slugs = await getAllArchiveSlugs();
  return slugs.map((item) => ({
    category: item.category_slug,
    slug: item.slug_en,
  }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const article = await getArticleBySlug(slug, category);

  if (!article) {
    return {
      title: "खबर नहीं मिली",
      robots: { index: false, follow: false },
    };
  }

  const canonical =
    article.canonical_url ||
    `${siteBaseUrl}/${article.category.slug_en}/${article.slug_en}`;
  const ogImageUrl = buildWhatsAppOgImageUrl(article.featured_image.asset_url);

  return {
    title: article.seo_title || article.title_hi,
    description: article.seo_description || article.summary_hi,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
    openGraph: {
      type: "article",
      locale: "hi_IN",
      url: canonical,
      siteName: "ताज़ा समाचार",
      title: article.seo_title || article.title_hi,
      description: article.seo_description || article.summary_hi,
      publishedTime: toISTIsoString(article.published_at),
      modifiedTime: toISTIsoString(article.updated_at),
      authors: [`${siteBaseUrl}/author/${article.author.slug}`],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: article.featured_image.alt_text_hi,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.seo_title || article.title_hi,
      description: article.seo_description || article.summary_hi,
      images: [ogImageUrl],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { category, slug } = await params;
  const article = await getArticleBySlug(slug, category);

  if (!article) {
    notFound();
  }

  const [relatedArticles, homepageData] = await Promise.all([
    getRelatedArticles(article.category.slug_en, article.slug_en),
    getHomepageData(),
  ]);

  const latestFive = homepageData.latestWire
    .filter((item) => item.id !== article.id)
    .slice(0, 5);

  const canonicalUrl =
    article.canonical_url ||
    `${siteBaseUrl}/${article.category.slug_en}/${article.slug_en}`;
  const readingMinutes = estimateReadingTimeHi(article.body);

  const featuredImageAbs = article.featured_image.asset_url.startsWith("http")
    ? article.featured_image.asset_url
    : `${siteBaseUrl}${article.featured_image.asset_url}`;

  const newsArticleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: article.title_hi,
    description: article.summary_hi,
    image: [featuredImageAbs],
    datePublished: toISTIsoString(article.published_at),
    dateModified: toISTIsoString(article.updated_at),
    inLanguage: "hi",
    author: {
      "@type": "Person",
      name: article.author.name_hi,
      jobTitle: article.author.designation_hi,
      url: `${siteBaseUrl}/author/${article.author.slug}`,
    },
    publisher: {
      "@type": "Organization",
      name: homepageData.siteSettings.site_title_hi,
      logo: {
        "@type": "ImageObject",
        url: `${siteBaseUrl}/assets/logo-512x512.svg`,
      },
    },
  };

  const breadcrumbItems = [
    { name: "होम", item: siteBaseUrl },
    {
      name: article.category.name_hi,
      item: `${siteBaseUrl}/category/${article.category.slug_en}`,
    },
    {
      name: article.title_hi,
      item: canonicalUrl,
    },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.name,
      item: entry.item,
    })),
  };

  return (
    <main className="mx-auto max-w-[1120px] space-y-6">
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="ब्रेडक्रंब" className="meta-mono text-[11px] text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-accent-dark hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/category/${article.category.slug_en}`}
              className="hover:text-accent-dark hover:underline"
            >
              {article.category.name_hi}
            </Link>
          </li>
        </ol>
      </nav>

      {/* Desktop 740px Reading Lane + 336px Sticky Right Sidebar */}
      <div className="grid items-start justify-center gap-8 lg:grid-cols-[minmax(0,740px)_minmax(17rem,21rem)]">
        <article className="min-w-0 space-y-6 rounded-2xl border border-rule bg-surface p-5 shadow-[0_1px_4px_rgba(18,18,18,0.04)] dark:shadow-none sm:p-7 md:p-9">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/category/${article.category.slug_en}`}
                  className="rounded-full border border-accent bg-accent px-3 py-0.5 meta-mono text-[10px] font-bold text-on-accent transition-opacity hover:opacity-90"
                >
                  {article.category.name_hi}
                </Link>
                {article.region ? (
                  <Link
                    href={`/state/${article.region.slug_en}`}
                    className="rounded-full border border-rule bg-panel/60 px-3 py-0.5 meta-mono text-[10px] text-ink transition-colors hover:border-accent/55"
                  >
                    {article.region.name_hi}
                  </Link>
                ) : null}
              </div>

              <span className="meta-mono text-[10px] text-accent-dark tabular-nums">
                {readingMinutes} MIN READ
              </span>
            </div>

            <h1 className="hindi-matra-safe font-headline-hi text-[26px] font-bold leading-[1.38] tracking-[-0.015em] text-pretty text-ink sm:text-[32px] md:text-[36px]">
              {article.title_hi}
            </h1>

            {article.summary_hi && article.summary_hi !== article.title_hi ? (
              <p className="text-[17px] font-semibold leading-[1.75] text-muted md:text-[19px]">
                {article.summary_hi}
              </p>
            ) : null}

            <div className="grid gap-2 border-y border-rule py-3 text-[13px] text-muted sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <span className="meta-mono text-[10px] text-muted">BY</span>
                <Link
                  href={`/author/${article.author.slug}`}
                  className="font-bold text-ink underline decoration-rule-strong underline-offset-4 hover:text-accent-dark"
                >
                  {article.author.name_hi}
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
                <span>
                  <span className="meta-mono text-[10px]">PUBLISHED:</span>{" "}
                  <time dateTime={toISTIsoString(article.published_at)}>
                    {formatExactIST(article.published_at)}
                  </time>
                </span>
                {article.updated_at !== article.published_at ? (
                  <span>
                    <span className="meta-mono text-[10px]">UPDATED:</span>{" "}
                    <time dateTime={toISTIsoString(article.updated_at)}>
                      {formatExactIST(article.updated_at)}
                    </time>
                  </span>
                ) : null}
              </div>
            </div>
          </header>

          <figure className="overflow-hidden rounded-xl border border-rule bg-panel">
            <div className="aspect-video w-full overflow-hidden bg-panel">
              <NewsImage
                src={article.featured_image.asset_url}
                alt={article.featured_image.alt_text_hi}
                width={1200}
                height={675}
                priority
                sizes="(max-width: 920px) 100vw, 740px"
              />
            </div>
            {article.featured_image.caption_hi || article.featured_image.credit ? (
              <figcaption className="flex flex-wrap justify-between gap-x-3 border-t border-rule px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                <span>{article.featured_image.caption_hi}</span>
                {article.featured_image.credit ? (
                  <span className="meta-mono text-[10px] font-semibold text-ink">
                    {article.featured_image.credit}
                  </span>
                ) : null}
              </figcaption>
            ) : null}
          </figure>

          <ArticleShareBar key={canonicalUrl} title={article.title_hi} url={canonicalUrl} />

          <ArticleBody
            highlights={article.highlights_hi}
            body={article.body}
          />

          <PostArticleFooter
            tags={article.tags}
            author={article.author}
            relatedArticles={relatedArticles}
          />
        </article>

        <aside
          aria-label="और ख़बरें"
          className="space-y-6 lg:sticky lg:top-[148px] lg:self-start"
        >
          <LatestNewsPanel articles={latestFive} />

          {homepageData.siteSettings.whatsapp_url ? (
            <section className="space-y-3 border border-rule-strong bg-charcoal p-5 text-[#F2EFE7]">
              <p className="meta-mono text-[10px] text-accent-light" lang="en">
                WHATSAPP UPDATES
              </p>
              <h2 className="text-lg font-extrabold leading-snug text-[#F2EFE7]">
                WhatsApp पर ताज़ा ख़बरें पाएं
              </h2>
              <a
                href={homepageData.siteSettings.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 w-full items-center justify-between border border-[#F2EFE7] bg-[#F2EFE7] px-4 text-xs font-bold text-[#111111] transition-colors hover:border-accent hover:bg-accent hover:text-[#FAF8F3]"
              >
                <span>चैनल से जुड़ें</span>
                <span aria-hidden="true">↗</span>
              </a>
            </section>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
