import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import {
  CompactListCard,
  getArticleHref,
  StandardGridCard,
} from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import { formatRelativeHindi } from "@/lib/hindi";
import type { Article } from "@/types/cms";

interface CategoryModuleProps {
  title_hi: string;
  slug_en: string;
  presentation?: "featured_split" | "grid";
  featured: Article;
  compact: Article[];
  indexLabel?: string;
}

export function CategoryModule({
  title_hi,
  slug_en,
  presentation = "featured_split",
  featured,
  compact,
  indexLabel = "04",
}: CategoryModuleProps) {
  const cleanSlug = stegaClean(slug_en);
  const isGrid = stegaClean(presentation) === "grid";
  const allStories = [featured, ...compact];

  return (
    <section aria-label={title_hi} className="space-y-5">
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            {indexLabel}
          </span>
          <h2 className="section-title">
            {title_hi}
            <span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>

        <Link
          href={`/category/${cleanSlug}`}
          className="section-link"
          aria-label={`${title_hi} की और ख़बरें`}
        >
          <span>और पढ़ें</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {isGrid ? (
        <div className="grid gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {allStories.map((story) => (
            <StandardGridCard key={story.id} article={story} />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <article className="min-w-0">
            <Link
              href={getArticleHref(featured)}
              className="group grid h-full items-stretch overflow-hidden rounded-2xl border border-rule bg-surface shadow-[0_1px_4px_rgba(18,18,18,0.04)] transition-[border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-accent/55 active:scale-[0.99] dark:shadow-none dark:hover:bg-panel/40 sm:grid-cols-2"
            >
              <div className="aspect-video w-full overflow-hidden border-b border-rule bg-panel sm:aspect-auto sm:min-h-[230px] sm:border-r sm:border-b-0">
                <NewsImage
                  src={featured.featured_image.asset_url}
                  alt={featured.featured_image.alt_text_hi}
                  width={800}
                  height={450}
                  sizes="(min-width: 768px) 29vw, (min-width: 640px) 48vw, 100vw"
                  className="h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.02]"
                />
              </div>

              <div className="flex min-w-0 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[13px] font-semibold text-muted">
                    <span className="rounded-full border border-accent/20 bg-accent-wash px-2.5 py-0.5 font-bold text-accent-dark">
                      {featured.category.name_hi}
                    </span>
                    <time dateTime={featured.published_at} className="tabular-nums">
                      {formatRelativeHindi(featured.published_at)}
                    </time>
                  </div>

                  <h3 className="mt-2.5 text-[18px] font-bold leading-[1.42] text-balance text-ink transition-colors duration-150 group-hover:text-accent-dark lg:text-[20px]">
                    {featured.title_hi}
                  </h3>

                  <p className="mt-2.5 line-clamp-3 max-w-[56ch] text-sm leading-[1.7] text-pretty text-muted">
                    {featured.summary_hi}
                  </p>
                </div>
              </div>
            </Link>
          </article>

          {compact.length > 0 ? (
            <div className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none md:self-stretch">
              {compact.map((item, idx) => (
                <CompactListCard key={item.id} article={item} index={idx} />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
