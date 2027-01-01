import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatRelativeHindi } from "@/lib/hindi";
import { getArticlePath } from "@/lib/urls";
import type { Article } from "@/types/cms";
import { NewsImage } from "./NewsImage";

const compactDate = new Intl.DateTimeFormat("hi-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function getArticleHref(
  article: Pick<Article, "slug_en" | "section_slug" | "category">
): string {
  return getArticlePath(article);
}

export function LeadHeroCard({ article }: { article: Article }) {
  return (
    <article className="min-w-0">
      <Link
        href={getArticleHref(article)}
        className="group block overflow-hidden rounded-2xl border border-rule bg-surface shadow-[0_1px_4px_rgba(18,18,18,0.04)] transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-accent/55 active:scale-[0.99] dark:shadow-none"
      >
        <div className="relative aspect-video overflow-hidden border-b border-rule bg-panel sm:aspect-[1.9/1]">
          <NewsImage
            src={article.featured_image.asset_url}
            alt={article.featured_image.alt_text_hi}
            width={1200}
            height={675}
            priority
            sizes="(min-width: 1328px) 760px, (min-width: 1024px) 60vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02] sm:object-[center_28%]"
          />
          {article.is_live_blog ? (
            <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold tracking-wide text-on-accent">
              <span className="size-1.5 rounded-full bg-on-accent" aria-hidden="true" />
              लाइव अपडेट
            </span>
          ) : null}
        </div>

        <div className="space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-semibold text-muted">
            <span className="rounded-full border border-accent/25 bg-accent-wash px-2.5 py-0.5 font-bold text-accent-dark">
              {article.region?.name_hi ?? article.category.name_hi}
            </span>
            <time dateTime={article.published_at} className="tabular-nums">
              {formatRelativeHindi(article.published_at)}
            </time>
          </div>

          <h2 className="hindi-matra-safe font-headline-hi text-[24px] font-bold leading-[1.4] tracking-[-0.015em] text-balance text-ink transition-colors duration-150 group-hover:text-accent-dark sm:text-[30px] lg:text-[36px]">
            {article.title_hi}
          </h2>

          <div className="flex items-end justify-between gap-4 pt-1">
            <p className="line-clamp-2 max-w-[65ch] text-sm leading-[1.75] text-pretty text-muted sm:text-[0.95rem]">
              {article.summary_hi}
            </p>
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-lg border border-rule bg-panel/60 text-ink transition-[colors,transform] duration-150 ease-[var(--ease-out)] group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent"
            >
              <ArrowUpRight className="size-4 transition-transform duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function SecondaryLeadCard({ article }: { article: Article }) {
  return (
    <article className="h-full min-w-0">
      <Link
        href={getArticleHref(article)}
        className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-rule bg-surface p-4 shadow-[0_1px_3px_rgba(18,18,18,0.03)] transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-accent/55 active:scale-[0.99] dark:shadow-none"
      >
        <div>
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-rule bg-panel">
            <NewsImage
              src={article.featured_image.asset_url}
              alt={article.featured_image.alt_text_hi}
              width={640}
              height={360}
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
              className="h-full w-full object-cover object-[center_20%] transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[13px] font-semibold text-muted">
            <span className="rounded-full border border-accent/20 bg-accent-wash px-2.5 py-0.5 font-bold text-accent-dark">
              {article.category.name_hi}
            </span>
            <time dateTime={article.published_at}>
              {formatRelativeHindi(article.published_at)}
            </time>
          </div>

          <h3 className="mt-2 text-[16px] font-bold leading-[1.45] text-ink transition-colors group-hover:text-accent-dark sm:text-[18px]">
            {article.title_hi}
          </h3>
        </div>
      </Link>
    </article>
  );
}

export function StandardGridCard({ article }: { article: Article }) {
  const href = getArticleHref(article);
  const date = new Date(article.published_at);

  return (
    <article className="h-full min-w-0">
      <Link
        href={href}
        className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_1px_3px_rgba(18,18,18,0.03)] transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-accent/55 active:scale-[0.99] dark:shadow-none"
      >
        <div>
          <div className="aspect-video w-full overflow-hidden border-b border-rule bg-panel">
            <NewsImage
              src={article.featured_image.asset_url}
              alt={article.featured_image.alt_text_hi}
              width={640}
              height={360}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="h-full w-full object-cover object-[center_20%] transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
            />
          </div>

          <div className="space-y-2.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold text-muted">
              <span className="rounded-full border border-accent/20 bg-accent-wash px-2.5 py-0.5 font-bold text-accent-dark">
                {article.region?.name_hi ?? article.category.name_hi}
              </span>
              {Number.isNaN(date.getTime()) ? null : (
                <time dateTime={article.published_at}>{compactDate.format(date)}</time>
              )}
            </div>

            <h3 className="text-[16px] leading-[1.45] font-bold text-ink transition-colors duration-150 group-hover:text-accent-dark sm:text-[18px]">
              {article.title_hi}
            </h3>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function CompactListCard({
  article,
  index,
}: {
  article: Article;
  index?: number;
}) {
  const href = getArticleHref(article);
  const idxLabel =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <article>
      <Link
        href={href}
        className="group flex items-start justify-between gap-3 px-4 py-4 transition-colors duration-150 hover:bg-panel/45"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 text-[13px] font-semibold text-muted">
            {idxLabel ? (
              <span className="font-brand text-[13px] font-bold text-accent-dark tabular-nums">
                {idxLabel}.
              </span>
            ) : null}
            <span className="font-semibold text-ink/85">{article.category.name_hi}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.published_at} className="tabular-nums">
              {formatRelativeHindi(article.published_at)}
            </time>
          </div>
          <h3 className="text-[16px] leading-[1.48] font-semibold text-ink transition-colors group-hover:text-accent-dark sm:text-[17px]">
            {article.title_hi}
          </h3>
        </div>
        <span
          aria-hidden="true"
          className="mt-1 shrink-0 text-muted transition-[colors,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-accent-dark"
        >
          <ArrowRight className="size-3.5" />
        </span>
      </Link>
    </article>
  );
}
