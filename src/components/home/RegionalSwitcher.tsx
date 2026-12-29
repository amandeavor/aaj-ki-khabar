"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { useState } from "react";
import { CompactListCard, StandardGridCard } from "@/components/ui/ArticleCard";
import type { Article, CategoryOrRegion } from "@/types/cms";

interface RegionalSwitcherProps {
  regions: CategoryOrRegion[];
  articlesBySlug: Record<string, Article[]>;
  sectionTitle?: string;
  presentation?: string;
  indexLabel?: string;
}

export function RegionalSwitcher({
  regions,
  articlesBySlug,
  sectionTitle = "राज्य / शहर की ख़बरें",
  presentation = "default",
  indexLabel = "02",
}: RegionalSwitcherProps) {
  const [activeSlug, setActiveSlug] = useState(regions[0]?.slug_en);
  const activeRegion =
    regions.find((r) => stegaClean(r.slug_en) === stegaClean(activeSlug)) ??
    regions[0];
  if (!activeRegion) return null;

  const cleanSlug = stegaClean(activeRegion.slug_en);
  const stories = articlesBySlug[cleanSlug] ?? [];
  const isCompact = stegaClean(presentation) === "compact";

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
            {indexLabel}
          </span>
          <h2 id="regional-heading" className="section-title">
            {sectionTitle}
            <span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>

        <Link href={`/state/${cleanSlug}`} className="section-link">
          <span>{activeRegion.name_hi} की सभी ख़बरें</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div
        role="group"
        aria-label="राज्य चुनें"
        className="nav-scroll flex flex-nowrap gap-2 overflow-x-auto pb-1 pr-6 [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:flex-wrap sm:overflow-visible sm:pr-0 sm:[mask-image:none]"
      >
        {regions.map((region) => {
          const regionCleanSlug = stegaClean(region.slug_en);
          const isSelected = regionCleanSlug === cleanSlug;
          return (
            <button
              key={stegaClean(region.id) || regionCleanSlug}
              type="button"
              aria-pressed={isSelected}
              aria-controls="regional-stories"
              onClick={() => setActiveSlug(region.slug_en)}
              className={`min-h-10 shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-bold whitespace-nowrap transition-[colors,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.95] sm:min-h-9 ${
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

      {stories.length === 0 ? (
        <p
          id="regional-stories"
          role="status"
          className="rounded-xl border border-rule bg-surface p-5 text-sm text-muted"
        >
          {activeRegion.name_hi} से अभी कोई ख़बर प्रकाशित नहीं हुई है।
        </p>
      ) : isCompact ? (
        <div
          id="regional-stories"
          className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none"
        >
          {stories.map((story, idx) => (
            <CompactListCard key={story.id} article={story} index={idx} />
          ))}
        </div>
      ) : (
        <div
          id="regional-stories"
          className="grid gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4"
        >
          {stories.map((story) => (
            <StandardGridCard key={story.id} article={story} />
          ))}
        </div>
      )}
    </section>
  );
}
