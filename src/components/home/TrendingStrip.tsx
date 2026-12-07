import Link from "next/link";
import { getArticleHref } from "@/components/ui/ArticleCard";
import type { Article } from "@/types/cms";

export function TrendingStrip({ stories }: { stories: Article[] }) {
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="trending-heading" className="space-y-4">
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            03
          </span>
          <h2 id="trending-heading" className="section-title">
            ट्रेंडिंग ख़बरें<span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stories.map((story, idx) => {
          const rankNumber = String(story.trending_rank ?? idx + 1).padStart(2, "0");
          return (
            <li key={story.id}>
              <Link
                href={getArticleHref(story)}
                className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-rule bg-surface p-5 shadow-[0_1px_3px_rgba(18,18,18,0.03)] transition-colors duration-150 hover:border-accent/55 hover:bg-panel/35 dark:shadow-none"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="display-latin text-3xl font-extrabold text-ink tabular-nums"
                  >
                    {rankNumber}
                    <span className="text-accent">.</span>
                  </span>
                  <span className="rounded-full border border-accent/20 bg-accent-wash px-2.5 py-0.5 text-[13px] font-bold text-accent-dark">
                    {story.category.name_hi}
                  </span>
                </div>

                <h3 className="text-[16px] leading-[1.45] font-bold text-ink transition-colors group-hover:text-accent-dark sm:text-[18px]">
                  {story.title_hi}
                </h3>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
