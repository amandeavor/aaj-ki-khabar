import { ArrowDown } from "lucide-react";
import { stegaClean } from "next-sanity";
import { LeadHeroCard, SecondaryLeadCard } from "@/components/ui/ArticleCard";
import { LatestNewsPanel } from "@/components/ui/LatestNewsPanel";
import type { Article } from "@/types/cms";

interface HeroClusterProps {
  primaryLead: Article;
  secondaryLeads: Article[];
  latestWire: Article[];
  showLatestWire?: boolean;
  showRegionalAnchor?: boolean;
  sectionTitle?: string;
  latestTitle?: string;
  presentation?: string;
  indexLabel?: string;
}

export function HeroCluster({
  primaryLead,
  secondaryLeads,
  latestWire,
  showLatestWire = true,
  showRegionalAnchor = true,
  sectionTitle = "मुख्य ख़बरें",
  latestTitle = "ताज़ा ख़बरें",
  presentation = "default",
  indexLabel = "01",
}: HeroClusterProps) {
  const featuredIds = new Set([
    primaryLead.id,
    ...secondaryLeads.map((article) => article.id),
  ]);
  const otherLatest = latestWire
    .filter((article) => !featuredIds.has(article.id))
    .slice(0, 6);
  const headlines = otherLatest.length ? otherLatest : latestWire.slice(0, 6);
  const isStacked = stegaClean(presentation) === "compact";

  return (
    <section aria-labelledby="lead-heading" className="space-y-6">
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            {indexLabel}
          </span>
          <h2 id="lead-heading" className="section-title">
            {sectionTitle}
            <span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>

        <nav aria-label="होमपेज के अनुभाग" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {showLatestWire && headlines.length > 0 ? (
            <a
              href="#latest-wire"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-muted underline-offset-4 transition-colors hover:text-accent-dark hover:underline"
            >
              <span>{latestTitle}</span>
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
          {showRegionalAnchor ? (
            <a
              href="#regional-news"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-muted underline-offset-4 transition-colors hover:text-accent-dark hover:underline"
            >
              <span>राज्य / शहर</span>
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </nav>
      </div>

      {/* Layout presentation: 2-column split (default) or stacked full-width hero */}
      <div
        className={`grid items-start gap-6 lg:gap-8 ${
          !isStacked && showLatestWire && headlines.length > 0
            ? "lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]"
            : ""
        }`}
      >
        <LeadHeroCard article={primaryLead} />

        {!isStacked && showLatestWire && headlines.length > 0 ? (
          <LatestNewsPanel
            id="latest-wire"
            articles={headlines}
            headingLevel={3}
          />
        ) : null}
      </div>

      {/* Breathable 3-column secondary leads row */}
      {secondaryLeads.length > 0 ? (
        <div className="grid items-stretch gap-5 border-t border-rule pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryLeads.map((article, idx) => (
            <div
              key={article.id}
              className={`h-full ${
                secondaryLeads.length === 3 && idx === 0
                  ? "sm:col-span-2 lg:col-span-1"
                  : ""
              }`}
            >
              <SecondaryLeadCard article={article} />
            </div>
          ))}
        </div>
      ) : null}

      {isStacked && showLatestWire && headlines.length > 0 ? (
        <LatestNewsPanel
          id="latest-wire"
          articles={headlines}
          headingLevel={3}
        />
      ) : null}
    </section>
  );
}
