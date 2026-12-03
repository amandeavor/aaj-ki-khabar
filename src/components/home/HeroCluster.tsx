import { Clock3, MapPin } from "lucide-react";
import { LeadHeroCard, SecondaryLeadCard } from "@/components/ui/ArticleCard";
import { LatestNewsPanel } from "@/components/ui/LatestNewsPanel";
import type { Article } from "@/types/cms";

interface HeroClusterProps {
  primaryLead: Article;
  secondaryLeads: Article[];
  latestWire: Article[];
}

export function HeroCluster({
  primaryLead,
  secondaryLeads,
  latestWire,
}: HeroClusterProps) {
  const featuredIds = new Set([primaryLead.id, ...secondaryLeads.map((article) => article.id)]);
  const otherLatest = latestWire.filter((article) => !featuredIds.has(article.id)).slice(0, 5);
  const headlines = otherLatest.length ? otherLatest : latestWire.slice(0, 5);

  return (
    <section aria-labelledby="lead-heading">
      <div className="section-heading mb-3 gap-x-2 pb-1.5 sm:mb-4">
        <h2 id="lead-heading" className="section-title text-[clamp(1.35rem,2.3vw,2.125rem)]">मुख्य ख़बरें</h2>
        <nav aria-label="होमपेज के अनुभाग" className="flex items-center gap-2.5 sm:gap-5">
          {headlines.length > 0 ? (
            <a href="#latest-wire" className="flex min-h-10 items-center gap-1.5 rounded-sm text-xs font-bold text-muted hover:text-accent sm:text-sm">
              <Clock3 className="hidden size-4 text-accent min-[370px]:block" aria-hidden="true" />
              ताज़ा ख़बरें
            </a>
          ) : null}
          <a href="#regional-news" className="flex min-h-10 items-center gap-1.5 rounded-sm text-xs font-bold text-muted hover:text-accent sm:text-sm">
            <MapPin className="hidden size-4 text-accent min-[370px]:block" aria-hidden="true" />
            राज्य / शहर
          </a>
        </nav>
      </div>

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] xl:gap-7">
        <LeadHeroCard article={primaryLead} />

        {secondaryLeads.length ? (
          <div className="min-w-0 divide-y divide-rule border-t border-rule pt-4 md:border-t-0 md:pt-0 xl:border-x xl:border-rule xl:px-5">
            {secondaryLeads.map((article, index) => (
              <SecondaryLeadCard key={article.id} article={article} featured={index === 0} />
            ))}
          </div>
        ) : null}

        <LatestNewsPanel
          id="latest-wire"
          articles={headlines}
          headingLevel={3}
          className="md:col-span-2 md:max-xl:[&>ol]:grid md:max-xl:[&>ol]:grid-cols-2 md:max-xl:[&>ol]:gap-x-5 xl:col-span-1"
        />
      </div>
    </section>
  );
}
