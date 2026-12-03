import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatRelativeHindi } from "@/lib/hindi";
import type { Article } from "@/types/cms";
import { NewsImage } from "./NewsImage";

const compactDate = new Intl.DateTimeFormat("hi-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function getArticleHref(article: Pick<Article, "slug_en" | "category">): string {
  return `/${article.category.slug_en}/${article.slug_en}`;
}

export function LeadHeroCard({ article }: { article: Article }) {
  return (
    <article className="min-w-0">
      <Link
        href={getArticleHref(article)}
        className="group block overflow-hidden rounded-2xl border border-rule bg-surface shadow-[0_1px_3px_rgba(39,37,31,0.04)] transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-[0_12px_28px_-14px_rgba(39,37,31,0.16)]"
      >
        <div className="aspect-video overflow-hidden bg-rule sm:aspect-[1.95/1]">
          <NewsImage
            src={article.featured_image.asset_url}
            alt={article.featured_image.alt_text_hi}
            width={1200}
            height={675}
            priority
            sizes="(min-width: 1328px) 608px, (min-width: 1280px) 47vw, (min-width: 768px) 58vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] sm:object-[center_28%]"
          />
        </div>
        <div className="space-y-2.5 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-relaxed text-muted">
            <span className="font-bold text-accent">{article.region?.name_hi ?? article.category.name_hi}</span>
            {article.is_live_blog ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-wash px-2 py-0.5 font-bold text-accent">
                <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                लाइव अपडेट
              </span>
            ) : null}
            <time dateTime={article.published_at}>{formatRelativeHindi(article.published_at)}</time>
          </div>
          <h3 className="font-editorial text-[clamp(1.5rem,2.6vw,2.3rem)] leading-[1.34] text-pretty text-ink transition-colors duration-150 group-hover:text-accent">
            {article.title_hi}
          </h3>
          <div className="flex items-center justify-between gap-3">
            <p className="line-clamp-2 text-sm leading-[1.7] text-muted sm:text-[0.9375rem]">
              {article.summary_hi}
            </p>
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-wash text-accent transition-colors duration-150 group-hover:bg-accent group-hover:text-white">
              <ArrowUpRight className="size-[1.125rem]" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function SecondaryLeadCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <article className="min-w-0 py-3.5 first:pt-0 last:pb-0">
      <Link
        href={getArticleHref(article)}
        className={`group flex flex-row-reverse items-start gap-3 rounded-lg ${featured ? "md:block" : ""}`}
      >
        <div className={`aspect-[4/3] w-[5.25rem] shrink-0 overflow-hidden rounded-lg bg-rule sm:w-[5.75rem] ${featured ? "md:aspect-video md:w-full md:rounded-xl" : ""}`}>
          <NewsImage
            src={article.featured_image.asset_url}
            alt={article.featured_image.alt_text_hi}
            width={640}
            height={360}
            sizes={featured ? "(min-width: 1328px) 304px, (min-width: 1280px) 25vw, (min-width: 768px) 40vw, 92px" : "92px"}
            className="h-full w-full object-cover"
          />
        </div>
        <div className={`min-w-0 flex-1 ${featured ? "md:mt-2.5" : ""}`}>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted">
            <span className="font-bold text-accent">
              {article.category.name_hi}
            </span>
            <time dateTime={article.published_at}>
              {formatRelativeHindi(article.published_at)}
            </time>
          </div>
          <h3 className={`mt-1 text-[0.9375rem] leading-[1.4] font-bold text-ink group-hover:text-accent ${featured ? "md:text-lg lg:text-xl" : ""}`}>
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
    <article className="min-w-0">
      <Link
        href={href}
        className="group block h-full rounded-xl border border-rule bg-surface shadow-[0_1px_2px_rgba(39,37,31,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-[0_10px_24px_-14px_rgba(39,37,31,0.14)]"
      >
        <div className="aspect-video w-full overflow-hidden rounded-t-[11px] bg-rule">
          <NewsImage
            src={article.featured_image.asset_url}
            alt={article.featured_image.alt_text_hi}
            width={640}
            height={360}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs text-muted">
            <span className="font-bold text-accent">
              {article.region?.name_hi ?? article.category.name_hi}
            </span>
            {Number.isNaN(date.getTime()) ? null : (
              <time dateTime={article.published_at}>{compactDate.format(date)}</time>
            )}
          </div>
          <h3 className="mt-1.5 text-base leading-[1.45] font-bold text-ink transition-colors duration-150 group-hover:text-accent">
            {article.title_hi}
          </h3>
        </div>
      </Link>
    </article>
  );
}

export function CompactListCard({ article }: { article: Article }) {
  const href = getArticleHref(article);
  return (
    <article className="py-3.5 first:pt-0 last:pb-0">
      <Link
        href={href}
        className="group block rounded"
      >
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-xs text-muted">
          <span className="font-bold text-accent">
            {article.category.name_hi}
          </span>
          <time dateTime={article.published_at}>
            {formatRelativeHindi(article.published_at)}
          </time>
        </div>
        <h3 className="mt-1 text-[15px] leading-[1.45] font-semibold text-ink group-hover:text-accent md:text-base">
          {article.title_hi}
        </h3>
      </Link>
    </article>
  );
}
