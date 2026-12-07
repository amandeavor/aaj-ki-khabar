import { ArrowDown } from "lucide-react";
import { LeadHeroCard, SecondaryLeadCard } from "@/components/ui/ArticleCard";
import { LatestNewsPanel } from "@/components/ui/LatestNewsPanel";
import type { Article } from "@/types/cms";

interface HeroClusterProps {
  primaryLead: Article;
  secondaryLeads: Article[];
  latestWire: Article[];
  showLatestWire?: boolean;
}

export function HeroCluster({
  primaryLead,
  secondaryLeads,
  latestWire,
  showLatestWire = true,
}: HeroClusterProps) {
  const featuredIds = new Set([
    primaryLead.id,
    ...secondaryLeads.map((article) => article.id),
  ]);
  const otherLatest = latestWire
    .filter((article) => !featuredIds.has(article.id))
    .slice(0, 5);
  const headlines = otherLatest.length ? otherLatest : latestWire.slice(0, 5);

  return (
    <section aria-labelledby="lead-heading" className="space-y-6">
      <div className="section-heading">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="meta-mono text-muted" lang="en">
            01
          </span>
          <h2 id="lead-heading" className="section-title">
            मुख्य ख़बरें<span className="text-accent" aria-hidden="true">.</span>
          </h2>
        </div>

        <nav aria-label="होमपेज के अनुभाग" className="flex items-center gap-5">
          {showLatestWire && headlines.length > 0 ? (
            <a
              href="#latest-wire"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-muted underline-offset-4 transition-colors hover:text-accent-dark hover:underline"
            >
              <span>ताज़ा ख़बरें</span>
              <ArrowDown className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
          <a
            href="#regional-news"
            className="inline-flex items-center gap-1 text-[13px] font-bold text-muted underline-offset-4 transition-colors hover:text-accent-dark hover:underline"
          >
            <span>राज्य / शहर</span>
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>

      {/* Comfortable 2-column top layout (Lead Story + Latest Wire) */}
      <div
        className={`grid items-start gap-6 lg:gap-8 ${
          showLatestWire && headlines.length > 0
            ? "lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]"
            : ""
        }`}
      >
        <LeadHeroCard article={primaryLead} />

        {showLatestWire && headlines.length > 0 ? (
          <LatestNewsPanel
            id="latest-wire"
            articles={headlines}
            headingLevel={3}
          />
        ) : null}
      </div>

      {/* Breathable 3-column secondary leads row */}
      {secondaryLeads.length > 0 ? (
        <div className="grid gap-5 border-t border-rule pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryLeads.map((article, index) => (
            <SecondaryLeadCard
              key={article.id}
              article={article}
              featured={index === 0}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
