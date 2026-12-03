import { ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  CompactListCard,
  getArticleHref,
} from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import { formatRelativeHindi } from "@/lib/hindi";
import type { Article } from "@/types/cms";

interface CategoryModuleProps {
  title_hi: string;
  slug_en: string;
  featured: Article;
  compact: Article[];
}

export function CategoryModule({
  title_hi,
  slug_en,
  featured,
  compact,
}: CategoryModuleProps) {
  return (
    <section aria-label={title_hi} className="space-y-4">
      <div className="section-heading">
        <h2 className="section-title">{title_hi}</h2>
        <Link href={`/category/${slug_en}`} className="section-link" aria-label={`${title_hi} की और ख़बरें`}>
          और पढ़ें
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] md:gap-6">
        <article className="min-w-0">
          <Link
            href={getArticleHref(featured)}
            className="group grid h-full items-center gap-4 rounded-xl border border-rule bg-surface p-3.5 shadow-[0_1px_2px_rgba(39,37,31,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-[0_10px_24px_-14px_rgba(39,37,31,0.14)] sm:grid-cols-2 sm:p-4"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-rule">
              <NewsImage
                src={featured.featured_image.asset_url}
                alt={featured.featured_image.alt_text_hi}
                width={800}
                height={450}
                sizes="(min-width: 768px) 29vw, (min-width: 640px) 48vw, 100vw"
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted">
                <span className="font-bold text-accent">{featured.category.name_hi}</span>
                <time dateTime={featured.published_at}>{formatRelativeHindi(featured.published_at)}</time>
              </div>
              <h3 className="mt-1.5 font-editorial text-xl leading-[1.38] text-ink transition-colors duration-150 group-hover:text-accent lg:text-2xl">
                {featured.title_hi}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-[1.7] text-muted">
                {featured.summary_hi}
              </p>
            </div>
          </Link>
        </article>

        {compact.length ? (
          <div className="divide-y divide-rule md:self-center">
            {compact.map((item) => <CompactListCard key={item.id} article={item} />)}
          </div>
        ) : null}
      </div>
    </section>
  );
}
