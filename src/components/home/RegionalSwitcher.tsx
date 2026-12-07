"use client";

import { ArrowRight } from "lucide-react";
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
      className="space-y-5"
    >
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            02
          </span>
          <h2 id="regional-heading" className="section-title">
            राज्य / शहर की ख़बरें<span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>

        <Link href={`/state/${activeRegion.slug_en}`} className="section-link">
          <span>{activeRegion.name_hi} की सभी ख़बरें</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 1px outlined pill filters per Style Guide Section 9 */}
      <div
        role="group"
        aria-label="राज्य चुनें"
        className="nav-scroll flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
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
              className={`min-h-9 shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-bold whitespace-nowrap transition-colors duration-150 ${
                isSelected
                  ? "border-accent bg-accent text-on-accent"
                  : "border-rule bg-surface text-ink hover:border-accent/60 hover:text-accent-dark"
              }`}
            >
              {region.name_hi}
            </button>
          );
        })}
      </div>

      <div
        id="regional-stories"
        className="grid gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4"
      >
        {stories.length > 0 ? (
          stories.map((story) => <StandardGridCard key={story.id} article={story} />)
        ) : (
          <p
            role="status"
            className="col-span-full rounded-xl border border-rule bg-surface p-5 text-sm text-muted"
          >
            {activeRegion.name_hi} से अभी कोई ख़बर प्रकाशित नहीं हुई है।
          </p>
        )}
      </div>
    </section>
  );
}
