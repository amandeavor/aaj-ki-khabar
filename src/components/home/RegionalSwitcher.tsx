"use client";

import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import type { Article, CategoryOrRegion } from "@/types/cms";

interface RegionalSwitcherProps {
  regions: CategoryOrRegion[];
  articlesBySlug: Record<string, Article[]>;
}

export function RegionalSwitcher({
  regions,
  articlesBySlug,
}: RegionalSwitcherProps) {
  const [activeSlug, setActiveSlug] = useState(regions[0]?.slug_en);
  const activeRegion = regions.find((r) => r.slug_en === activeSlug) ?? regions[0];
  if (!activeRegion) return null;

  const stories = (articlesBySlug[activeRegion.slug_en] ?? []).slice(0, 4);

  return (
    <section
      id="regional-news"
      aria-labelledby="regional-heading"
      tabIndex={-1}
      className="space-y-4 sm:space-y-5"
    >
      <div className="section-heading">
        <h2 id="regional-heading" className="section-title flex items-center gap-2.5">
          <MapPin className="size-5 text-accent" aria-hidden="true" />
          राज्य / शहर की ख़बरें
        </h2>
        <Link href={`/state/${activeRegion.slug_en}`} className="section-link">
          {activeRegion.name_hi} की सभी ख़बरें
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div
        role="group"
        aria-label="राज्य चुनें"
        className="nav-scroll flex flex-nowrap gap-2 overflow-x-auto rounded-xl border border-rule bg-surface p-2 sm:flex-wrap sm:overflow-visible"
      >
        {regions.map((region) => {
          const isSelected = region.slug_en === activeRegion.slug_en;
          return (
            <button
              key={region.id}
              type="button"
              aria-pressed={isSelected}
              aria-controls="regional-stories"
              onClick={() => setActiveSlug(region.slug_en)}
              className={`min-h-10 shrink-0 cursor-pointer rounded-lg border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                isSelected
                  ? "border-charcoal bg-charcoal text-white shadow-xs dark:border-accent dark:bg-accent dark:text-canvas"
                  : "border-transparent bg-canvas text-ink hover:border-rule-strong hover:bg-panel hover:text-accent"
              }`}
            >
              {region.name_hi}
            </button>
          );
        })}
      </div>

      <div id="regional-stories" className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {stories.length ? (
          stories.map((story) => <StandardGridCard key={story.id} article={story} />)
        ) : (
          <p role="status" className="col-span-full rounded-xl border border-rule bg-surface p-4 text-sm text-muted">
            {activeRegion.name_hi} से अभी कोई ख़बर प्रकाशित नहीं हुई है।
          </p>
        )}
      </div>
    </section>
  );
}
