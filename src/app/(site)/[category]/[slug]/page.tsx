import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { stegaClean } from "next-sanity";
import { ArticleReadTracker } from "@/components/analytics/ArticleReadTracker";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleShareBar } from "@/components/article/ArticleShareBar";
import { ArticleViewTracker } from "@/components/article/ArticleViewTracker";
import { PostArticleFooter } from "@/components/article/PostArticleFooter";
import { ReadingProgressBar } from "@/components/article/ReadingProgressBar";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { LatestNewsPanel } from "@/components/ui/LatestNewsPanel";
import { NewsImage } from "@/components/ui/NewsImage";
import {
  getAllArchiveSlugs,
  getArticleBySlug,
  getHomepageData,
  getRedirectForPath,
  getRedirectTargetByPreviousSlug,
  getRelatedArticles,
} from "@/lib/cms/repository";
import {
  estimateReadingTimeHi,
  formatExactIST,
  toISTIsoString,
} from "@/lib/hindi";
import { isDraftPreviewActive } from "@/lib/sanity/client";
import { siteBaseUrl } from "@/lib/sanity/env";
import { getArticleCanonicalUrl, isValidHttpOrRelativeUrl } from "@/lib/urls";

export const revalidate = 300;

interface ArticlePageProps {
  params: Promise<{ category: string; slug: string }>;
}

function buildWhatsAppOgImageUrl(assetUrl: string): string {
  const cleanUrl = stegaClean(assetUrl);
  const absolute = cleanUrl.startsWith("http")
    ? cleanUrl
    : `${siteBaseUrl}${cleanUrl.startsWith("/") ? "" : "/"}${cleanUrl}`;
  try {
    const parsed = new URL(absolute);
    if (parsed.hostname === "cdn.sanity.io") {
      parsed.searchParams.set("w", "1200");
      parsed.searchParams.set("h", "630");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("fm", "jpg");
      parsed.searchParams.set("q", "75");
    }
    return parsed.toString();
  } catch {
    return absolute;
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
  const [{ article }, inPreview] = await Promise.all([
    getArticleBySlug(slug, category),
    isDraftPreviewActive(),
  ]);

  if (!article) {
    return {
      title: "खबर नहीं मिली",
      robots: { index: false, follow: false },
    };
  }

  const canonical = getArticleCanonicalUrl(article, siteBaseUrl);
  const ogImageUrl = buildWhatsAppOgImageUrl(article.featured_image.asset_url);

  const rawAlt = stegaClean(article.featured_image.alt_text_hi || "").trim();
  const isRawFilename =
    !rawAlt || /^[a-z0-9_-]+(?:[._](?:jpg|jpeg|png|webp|avif|gif))$/i.test(rawAlt);
  const ogImageAlt = isRawFilename ? stegaClean(article.title_hi) : rawAlt;

  return {
    title: stegaClean(article.seo_title || article.title_hi),
    description: stegaClean(article.seo_description || article.summary_hi),
    alternates: {
      canonical,
    },
    robots: inPreview
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
        },
    openGraph: {
      type: "article",
      locale: "hi_IN",
      url: canonical,
      siteName: "ताज़ा समाचार",
      title: stegaClean(article.seo_title || article.title_hi),
      description: stegaClean(article.seo_description || article.summary_hi),
      publishedTime: toISTIsoString(article.published_at),
      modifiedTime: toISTIsoString(article.updated_at),
      section: stegaClean(article.category.name_hi),
      authors: [`${siteBaseUrl}/author/${stegaClean(article.author.slug)}`],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: stegaClean(article.seo_title || article.title_hi),
      description: stegaClean(article.seo_description || article.summary_hi),
      images: [ogImageUrl],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { category, slug } = await params;
  const { article, canonicalMismatchPath } = await getArticleBySlug(slug, category);

  if (canonicalMismatchPath) {
    permanentRedirect(canonicalMismatchPath);
  }

  if (!article) {
    const [redirectRule, prevSlugTarget] = await Promise.all([
      getRedirectForPath(`/${category}/${slug}`),
      getRedirectTargetByPreviousSlug(slug),
    ]);
    const safeTarget = redirectRule?.to_path?.trim() || "";
    if (
      safeTarget.startsWith("/") &&
      !safeTarget.startsWith("//") &&
      isValidHttpOrRelativeUrl(safeTarget)
    ) {
      if (redirectRule!.permanent) {
        permanentRedirect(safeTarget);
      }
      redirect(safeTarget);
    }
    if (prevSlugTarget) {
      permanentRedirect(prevSlugTarget);
    }
    notFound();
  }

  const [relatedArticles, homepageData] = await Promise.all([
    getRelatedArticles(article.category.slug_en, article.slug_en),
    getHomepageData(),
  ]);

  const { siteSettings } = homepageData;
  const layout = siteSettings.article_layout;
  const isCentered = stegaClean(layout.style) === "centered" || !layout.show_latest_sidebar;

  const latestFive = homepageData.latestWire
    .filter((item) => item.id !== article.id)
    .slice(0, 5);

  const canonicalUrl = getArticleCanonicalUrl(article, siteBaseUrl);
  const readingMinutes = estimateReadingTimeHi(article.body);

  const hasPhoto =
    article.featured_image.asset_url &&
    stegaClean(article.featured_image.asset_url) !== "/images/news-placeholder.svg";

  return (
    <main className="mx-auto max-w-[1120px] space-y-6">
      <ReadingProgressBar />
      <ArticleReadTracker
        slug={stegaClean(article.slug_en)}
        category={stegaClean(article.category.slug_en)}
      />

      <ArticleJsonLd
        article={article}
        canonicalUrl={canonicalUrl}
        publisherName={siteSettings.site_title_hi}
        publisherLogoUrl={siteSettings.site_logo_url}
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
              href={`/category/${stegaClean(article.category.slug_en)}`}
              className="hover:text-accent-dark hover:underline"
            >
              {article.category.name_hi}
            </Link>
          </li>
        </ol>
      </nav>

      <div
        className={
          isCentered
            ? "mx-auto max-w-[780px]"
            : "grid items-start justify-center gap-8 lg:grid-cols-[minmax(0,740px)_minmax(17rem,21rem)]"
        }
      >
        <article className="min-w-0 space-y-6 rounded-2xl border border-rule bg-surface p-5 shadow-[0_1px_4px_rgba(18,18,18,0.04)] dark:shadow-none sm:p-7 md:p-9">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/category/${stegaClean(article.category.slug_en)}`}
                  className="rounded-full border border-accent bg-accent px-3 py-0.5 meta-mono text-[10px] font-bold text-on-accent transition-opacity hover:opacity-90"
                >
                  {article.category.name_hi}
                </Link>
                {article.region ? (
                  <Link
                    href={`/state/${stegaClean(article.region.slug_en)}`}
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
                <span className="meta-mono text-[10px] text-muted">BY</span>{" "}
                <Link
                  href={`/author/${stegaClean(article.author.slug)}`}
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
                <ArticleViewTracker
                  slug={stegaClean(article.slug_en)}
                  title={stegaClean(article.title_hi)}
                />
              </div>
            </div>
          </header>

          {!(article.is_breaking_bulletin && !hasPhoto) ? (
            <figure className="overflow-hidden rounded-xl border border-rule bg-panel">
              <div className="w-full overflow-hidden bg-panel">
                <NewsImage
                  src={article.featured_image.asset_url}
                  alt={article.featured_image.alt_text_hi}
                  width={1200}
                  height={675}
                  priority
                  sizes="(max-width: 920px) 100vw, 740px"
                  className="mx-auto h-auto max-h-[80vh] w-full object-contain"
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
          ) : null}

          {layout.show_share_bar ? (
            <ArticleShareBar
              key={canonicalUrl}
              title={stegaClean(article.title_hi)}
              url={canonicalUrl}
            />
          ) : null}

          <ArticleBody
            highlights={layout.show_highlights ? article.highlights_hi : []}
            body={article.body}
          />

          <PostArticleFooter
            tags={article.tags}
            author={article.author}
            relatedArticles={relatedArticles}
            showAuthorBio={layout.show_author_bio}
            showRelated={layout.show_related}
          />
        </article>

        {!isCentered ? (
          <aside
            aria-label="और ख़बरें"
            className="space-y-6 lg:sticky lg:top-[148px] lg:self-start"
          >
            <LatestNewsPanel articles={latestFive} />

            {siteSettings.whatsapp_url ? (
              <section className="space-y-3 border border-rule-strong bg-charcoal p-5 text-[#F2EFE7]">
                <p className="meta-mono text-[10px] text-accent-light" lang="en">
                  WHATSAPP UPDATES
                </p>
                <h2 className="text-lg font-extrabold leading-snug text-[#F2EFE7]">
                  WhatsApp पर ताज़ा ख़बरें पाएं
                </h2>
                <a
                  href={stegaClean(siteSettings.whatsapp_url)}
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
        ) : null}
      </div>
    </main>
  );
}
