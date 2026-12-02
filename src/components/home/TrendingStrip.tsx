import { TrendingUp } from "lucide-react";
import Link from "next/link";
import { getArticleHref } from "@/components/ui/ArticleCard";
import type { Article } from "@/types/cms";

const rankFormat = new Intl.NumberFormat("hi-IN-u-nu-deva");

export function TrendingStrip({ stories }: { stories: Article[] }) {
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="trending-heading" className="rounded-2xl border border-rule bg-panel px-4 py-4 sm:px-6">
      <div className="mb-2 flex items-center gap-2.5 text-accent sm:mb-3">
        <TrendingUp className="size-5" aria-hidden="true" />
        <h2 id="trending-heading" className="text-lg font-bold text-ink sm:text-xl">ट्रेंडिंग ख़बरें</h2>
      </div>
      <ol className="grid gap-x-5 divide-y divide-rule sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        {stories.map((story) => (
          <li key={story.id} className="lg:pr-5 lg:last:pr-0">
            <Link href={getArticleHref(story)} className="group flex items-start gap-2.5 rounded-sm py-2">
              <span aria-hidden="true" className="min-w-5 text-[1.625rem] leading-none font-bold text-accent">
                {story.trending_rank === undefined ? null : rankFormat.format(story.trending_rank)}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-accent">{story.category.name_hi}</span>
                <span className="mt-0.5 block text-sm leading-[1.45] font-semibold text-ink group-hover:underline group-hover:underline-offset-3">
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
