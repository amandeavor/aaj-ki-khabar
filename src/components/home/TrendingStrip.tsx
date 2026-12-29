import Link from "next/link";
import { stegaClean } from "next-sanity";
import { getArticleHref } from "@/components/ui/ArticleCard";
import type { Article } from "@/types/cms";

interface TrendingStripProps {
  stories: Article[];
  sectionTitle?: string;
  presentation?: string;
  indexLabel?: string;
}

export function TrendingStrip({
  stories,
  sectionTitle = "ट्रेंडिंग ख़बरें",
  presentation = "default",
  indexLabel = "03",
}: TrendingStripProps) {
  if (stories.length === 0) return null;
  const isCompact = stegaClean(presentation) === "compact";

  return (
    <section aria-labelledby="trending-heading" className="space-y-4">
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            {indexLabel}
          </span>
          <h2 id="trending-heading" className="section-title">
            {sectionTitle}
            <span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>
      </div>

      {isCompact ? (
        <ol className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none">
          {stories.map((story, idx) => {
            const rankNumber = String(idx + 1).padStart(2, "0");
            return (
              <li key={story.id}>
                <Link
                  href={getArticleHref(story)}
                  className="group flex items-baseline gap-4 px-5 py-3.5 transition-colors hover:bg-panel/45"
                >
                  <span className="display-latin text-xl font-extrabold text-accent tabular-nums">
                    {rankNumber}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-accent-dark">
                      {story.category.name_hi}
                    </span>
                    <h3 className="mt-0.5 text-[16px] font-bold leading-[1.45] text-ink transition-colors group-hover:text-accent-dark">
                      {story.title_hi}
                    </h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stories.map((story, idx) => {
            const rankNumber = String(idx + 1).padStart(2, "0");
            return (
              <li key={story.id}>
                <Link
                  href={getArticleHref(story)}
                  className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-rule bg-surface p-5 shadow-[0_1px_3px_rgba(18,18,18,0.03)] transition-[border-color,background-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/55 hover:bg-panel/35 active:scale-[0.98] dark:shadow-none dark:hover:bg-panel/60"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className="display-latin text-3xl font-extrabold text-ink tabular-nums transition-colors duration-150 ease-[var(--ease-out)] group-hover:text-accent"
                    >
                      {rankNumber}
                      <span className="text-accent">.</span>
                    </span>
                    <span className="rounded-full border border-accent/20 bg-accent-wash px-2.5 py-0.5 text-[13px] font-bold text-accent-dark">
                      {story.category.name_hi}
                    </span>
                  </div>

                  <h3 className="text-[16px] leading-[1.45] font-bold text-balance text-ink transition-colors group-hover:text-accent-dark sm:text-[18px]">
                    {story.title_hi}
                  </h3>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
