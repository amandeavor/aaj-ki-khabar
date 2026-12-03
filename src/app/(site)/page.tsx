import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { CategoryModule } from "@/components/home/CategoryModule";
import { HeroCluster } from "@/components/home/HeroCluster";
import { RegionalSwitcher } from "@/components/home/RegionalSwitcher";
import { TrendingStrip } from "@/components/home/TrendingStrip";
import { VisualAndVideoStrip } from "@/components/home/VisualAndVideoStrip";
import { AdSlotContainer } from "@/components/ui/AdSlotContainer";
import { getArticleHref } from "@/components/ui/ArticleCard";
import { getHomepageData } from "@/lib/cms/repository";
import { formatRelativeHindi } from "@/lib/hindi";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 60;

export default async function HomePage() {
  const data = await getHomepageData();

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "आज की खबर",
        alternateName: "Aaj Ki Khabar",
        url: siteBaseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteBaseUrl}/assets/logo-512x512.svg`,
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91-94125-11844",
          contactType: "editorial",
          availableLanguage: ["Hindi", "English"],
        },
        sameAs: [
          "https://x.com/aajkikhabar",
          "https://youtube.com/@aajkikhabar",
          "https://instagram.com/aajkikhabar",
        ],
      },
      {
        "@type": "WebSite",
        name: "आज की खबर",
        url: siteBaseUrl,
        inLanguage: "hi",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteBaseUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  const midSlotKeys = ["home_mid_1", "home_mid_2", "home_mid_3"];

  return (
    <main className="space-y-8 md:space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      <h1 className="sr-only">
        आज की खबर (Aaj Ki Khabar) — ताज़ा हिंदी समाचार, देश, राज्य और विश्लेषण
      </h1>

      <AdSlotContainer
        slot={data.adSlots.home_top}
        slotKey="home_top"
        variant="leaderboard"
        hideEmpty
      />

      <HeroCluster
        primaryLead={data.primaryLead}
        secondaryLeads={data.secondaryLeads}
        latestWire={data.latestWire}
      />

      <RegionalSwitcher
        regions={data.regionalTabs}
        articlesBySlug={data.regionalArticlesBySlug}
      />

      <TrendingStrip stories={data.trendingStories} />

      {data.categoryModules.map((mod, index) => {
        const adKey = midSlotKeys[index] ?? `home_mid_${index + 1}`;
        return (
          <div key={mod.key} className="space-y-8">
            <CategoryModule
              title_hi={mod.title_hi}
              slug_en={mod.slug_en}
              featured={mod.featured}
              compact={mod.compact}
            />
            <AdSlotContainer
              slot={data.adSlots[adKey]}
              slotKey={adKey}
              variant="rectangle"
              hideEmpty
            />
          </div>
        );
      })}

      <VisualAndVideoStrip
        visualStories={data.visualStories}
        videoReports={data.videoReports}
      />

      <section aria-labelledby="analysis-heading" className="space-y-4">
        <div className="section-heading">
          <h2 id="analysis-heading" className="section-title">संपादकीय एवं गहन विश्लेषण</h2>
          <Link href="/category/politics" className="section-link">
            सभी विश्लेषण
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.opinionAndExplainers.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-rule bg-surface p-4 shadow-[0_1px_2px_rgba(39,37,31,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-[0_10px_24px_-14px_rgba(39,37,31,0.14)] sm:p-5"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted">
                <span className="font-bold text-accent">
                  {item.author.name_hi}
                </span>
                <time dateTime={item.published_at}>
                  {formatRelativeHindi(item.published_at)}
                </time>
              </div>
              <Link
                href={getArticleHref(item)}
                className="group mt-2 block rounded"
              >
                <h3 className="font-editorial text-xl text-ink group-hover:text-accent sm:text-2xl">
                  {item.title_hi}
                </h3>
                <p className="mt-2 text-sm leading-[1.75] text-muted">
                  {item.summary_hi}
                </p>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
