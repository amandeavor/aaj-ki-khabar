import { ArrowDown, Clock3, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleShareBar } from "@/components/article/ArticleShareBar";
import { LiveBlogTimeline } from "@/components/article/LiveBlogTimeline";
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

export const revalidate = 3600;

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
      siteName: "आज की खबर",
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
  const liveUpdates = article.is_live_blog ? article.live_updates ?? [] : [];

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
      name: "आज की खबर",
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
  ];
  if (article.subcategory) {
    breadcrumbItems.push({
      name: article.subcategory.name_hi,
      item: `${siteBaseUrl}/category/${article.subcategory.slug_en}`,
    });
  }
  breadcrumbItems.push({
    name: article.title_hi,
    item: canonicalUrl,
  });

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
    <main className="mx-auto max-w-[1080px] space-y-5">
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
      <nav aria-label="ब्रेडक्रंब" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="font-semibold hover:text-accent hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/category/${article.category.slug_en}`}
              className="font-semibold hover:text-accent hover:underline"
            >
              {article.category.name_hi}
            </Link>
          </li>
          {article.subcategory ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/category/${article.subcategory.slug_en}`}
                  className="font-semibold hover:text-accent hover:underline"
                >
                  {article.subcategory.name_hi}
                </Link>
              </li>
            </>
          ) : null}
        </ol>
      </nav>

      {/* Desktop 720px Reading Lane + 320px Sticky Right Sidebar */}
      <div className="grid items-start justify-center gap-8 lg:grid-cols-[minmax(0,720px)_minmax(16rem,20rem)] lg:gap-8">
        <article className="min-w-0 space-y-5 rounded-2xl border border-rule bg-surface p-4 sm:p-6 md:p-7">
          {/* ArticleHeader */}
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/category/${article.category.slug_en}`}
                className="inline-flex min-h-8 items-center rounded-md bg-accent-wash px-2.5 font-bold text-accent hover:bg-accent hover:text-white"
              >
                {article.category.name_hi}
              </Link>
              {article.region ? (
                <Link
                  href={`/state/${article.region.slug_en}`}
                  className="inline-flex min-h-8 items-center rounded-md bg-canvas px-2.5 font-semibold text-ink hover:bg-accent-wash hover:text-accent"
                >
                  {article.region.name_hi}
                </Link>
              ) : null}
            </div>

            <h1 className="font-editorial hindi-matra-safe text-[clamp(1.65rem,3.35vw,2.65rem)] text-pretty text-ink">
              {article.title_hi}
            </h1>

            <p className="text-base leading-[1.7] text-muted md:text-lg">
              {article.summary_hi}
            </p>

            <div className="space-y-2.5 border-t border-rule pt-3 text-xs text-muted sm:text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link
                  href={`/author/${article.author.slug}`}
                  className="font-bold text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  {article.author.name_hi}
                </Link>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock3 className="size-3.5 text-accent" aria-hidden="true" />
                  {readingMinutes} मिनट में पढ़ें
                </span>
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs leading-[1.5] text-muted">
                <span>
                  <strong className="text-muted">प्रकाशित:</strong>{" "}
                  <time dateTime={toISTIsoString(article.published_at)}>
                    {formatExactIST(article.published_at)}
                  </time>
                </span>
                <span>
                  <strong className="text-muted">अपडेट:</strong>{" "}
                  <time dateTime={toISTIsoString(article.updated_at)}>
                    {formatExactIST(article.updated_at)}
                  </time>
                </span>
              </div>
              {liveUpdates.length > 0 ? (
                <a href="#live-updates" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent-wash px-3 text-sm font-bold text-accent transition-colors duration-150 hover:bg-accent hover:text-white dark:hover:text-canvas">
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  लाइव अपडेट देखें
                  <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </header>

          {/* LeadMedia (16:9 with mandatory Hindi caption & photo credit) */}
          <figure>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-rule">
              <NewsImage
                src={article.featured_image.asset_url}
                alt={article.featured_image.alt_text_hi}
                width={1200}
                height={675}
                priority
                sizes="(max-width: 920px) 100vw, 720px"
              />
            </div>
            <figcaption className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs leading-relaxed text-muted">
              <span>{article.featured_image.caption_hi}</span>
              <span className="font-semibold">
                {article.featured_image.credit}
              </span>
            </figcaption>
          </figure>

          <ArticleShareBar key={canonicalUrl} title={article.title_hi} url={canonicalUrl} />

          {/* Reading Lane */}
          <ArticleBody
            highlights={article.highlights_hi}
            body={article.body}
          />

          {/* Conditional Live Blog Timeline */}
          {liveUpdates.length > 0 ? (
            <LiveBlogTimeline updates={liveUpdates} />
          ) : null}

          {/* Post-Article Footer */}
          <PostArticleFooter
            tags={article.tags}
            author={article.author}
            relatedArticles={relatedArticles}
          />
        </article>

        {/* 320px Sticky Right Sidebar */}
        <aside
          aria-label="और ख़बरें"
          className="space-y-6 lg:sticky lg:top-[148px] lg:self-start"
        >
          <LatestNewsPanel articles={latestFive} />

          <section className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/35">
            <h2 className="flex items-center gap-2 text-base font-bold text-emerald-950 dark:text-emerald-100">
              <MessageCircle className="size-5 shrink-0 text-emerald-800 dark:text-emerald-300" aria-hidden="true" />
              WhatsApp पर ताज़ा ख़बरें
            </h2>
            <a
              href="https://whatsapp.com/channel/aajkikhabar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-emerald-800 px-4 text-sm font-bold text-white transition-colors duration-150 hover:bg-emerald-950 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              चैनल से जुड़ें
            </a>
          </section>
        </aside>
      </div>
    </main>
  );
}
