import { ChevronRight, Clock3 } from "lucide-react";
import Link from "next/link";
import { formatRelativeHindi } from "@/lib/hindi";
import type { Article } from "@/types/cms";
import { getArticleHref } from "./ArticleCard";

interface LatestNewsPanelProps {
  articles: Article[];
  id?: string;
  className?: string;
  headingLevel?: 2 | 3;
}

export function LatestNewsPanel({ articles, id, className = "", headingLevel = 2 }: LatestNewsPanelProps) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  if (articles.length === 0) return null;

  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-label="ताज़ा ख़बरें"
      className={`min-w-0 rounded-2xl border border-rule bg-surface ${className}`}
    >
      <div className="flex items-center gap-2.5 rounded-t-[15px] border-b border-rule bg-panel px-4 py-3 text-ink sm:px-5">
        <Clock3 className="size-5 shrink-0 text-accent" aria-hidden="true" />
        <Heading className="font-editorial text-xl text-ink">ताज़ा ख़बरें</Heading>
      </div>

      <ol className="px-4 py-1 sm:px-5">
        {articles.map((item) => (
          <li key={item.id} className="relative border-s border-rule ps-3.5 before:absolute before:-start-1 before:top-[0.975rem] before:size-[7px] before:rounded-full before:bg-accent">
            <Link href={getArticleHref(item)} className="group block rounded-sm py-2">
              <div className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed text-muted">
                <time dateTime={item.published_at}>{formatRelativeHindi(item.published_at)}</time>
                <span className="font-bold text-accent">{item.region?.name_hi ?? item.category.name_hi}</span>
              </div>
              <p className="mt-0.5 text-sm leading-[1.45] font-semibold text-ink group-hover:text-accent">
                {item.title_hi}
              </p>
            </Link>
          </li>
        ))}
      </ol>

      <div className="border-t border-rule px-4 sm:px-5">
        <Link href="/search" className="section-link">
          सभी ख़बरें देखें
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
