import { TrendingUp } from "lucide-react";
import Link from "next/link";
import { getArticleHref } from "@/components/ui/ArticleCard";
import type { Article } from "@/types/cms";

const rankFormat = new Intl.NumberFormat("hi-IN-u-nu-deva");

export function TrendingStrip({ stories }: { stories: Article[] }) {
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="trending-heading" className="rounded-2xl border border-rule bg-panel/90 px-4 py-4 sm:px-6 sm:py-5">
      <div className="mb-3 flex items-center gap-2.5 border-b border-rule pb-2.5 text-accent">
        <TrendingUp className="size-5 shrink-0" aria-hidden="true" />
        <h2 id="trending-heading" className="font-editorial text-xl text-ink sm:text-2xl">ट्रेंडिंग ख़बरें</h2>
      </div>
      <ol className="grid gap-x-5 divide-y divide-rule sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        {stories.map((story) => (
          <li key={story.id} className="py-2.5 first:pt-0 last:pb-0 lg:py-0 lg:pr-5 lg:last:pr-0">
            <Link href={getArticleHref(story)} className="group flex items-start gap-3 rounded-sm py-1">
              <span aria-hidden="true" className="min-w-5 pt-0.5 text-[1.75rem] leading-none font-bold text-accent tabular-nums">
                {story.trending_rank === undefined ? null : rankFormat.format(story.trending_rank)}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-accent">{story.category.name_hi}</span>
                <span className="mt-0.5 block text-sm leading-[1.45] font-semibold text-ink transition-colors duration-150 group-hover:text-accent group-hover:underline group-hover:underline-offset-3">
                  {story.title_hi}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
