import { ArrowRight, Flame } from "lucide-react";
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

export function LatestNewsPanel({
  articles,
  id,
  className = "",
  headingLevel = 2,
}: LatestNewsPanelProps) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  if (articles.length === 0) return null;

  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-label="ताज़ा ख़बरें"
      className={`min-w-0 overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none ${className}`}
    >
      <div className="flex items-center justify-between border-b border-rule px-5 py-3.5 text-ink">
        <div className="flex items-center gap-2">
          <Flame className="size-4 text-accent" aria-hidden="true" />
          <Heading className="text-lg font-extrabold tracking-tight text-ink">
            ताज़ा ख़बरें
          </Heading>
        </div>
        <Link
          href="/search"
          className="inline-flex items-center gap-1 text-[13px] font-bold text-accent-dark hover:underline underline-offset-4"
        >
          <span>सभी देखें</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ol className="divide-y divide-rule">
        {articles.map((item, idx) => (
          <li key={item.id}>
            <Link
              href={getArticleHref(item)}
              className="group flex items-start gap-3.5 px-5 py-3.5 transition-colors duration-150 hover:bg-panel/70"
            >
              <span className="mt-0.5 shrink-0 font-mono text-xs font-bold text-accent-dark tabular-nums">
                {String(idx + 1).padStart(2, "0")}.
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-semibold text-muted">
                  <span className="font-bold text-ink">
                    {item.region?.name_hi ?? item.category.name_hi}
                  </span>
                  <span>·</span>
                  <time dateTime={item.published_at}>
                    {formatRelativeHindi(item.published_at)}
                  </time>
                </div>
                <p className="mt-1 text-[16px] leading-[1.48] font-semibold text-ink transition-colors group-hover:text-accent-dark">
                  {item.title_hi}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
