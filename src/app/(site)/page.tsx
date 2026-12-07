import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CategoryModule } from "@/components/home/CategoryModule";
import { HeroCluster } from "@/components/home/HeroCluster";
import { RegionalSwitcher } from "@/components/home/RegionalSwitcher";
import { TrendingStrip } from "@/components/home/TrendingStrip";
import { getArticleHref } from "@/components/ui/ArticleCard";
import { getHomepageData } from "@/lib/cms/repository";
import { formatRelativeHindi } from "@/lib/hindi";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 15;

export default async function HomePage() {
  const data = await getHomepageData();
  const { siteSettings } = data;

  const sameAs = [siteSettings.x_url, siteSettings.youtube_url].filter(Boolean);

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: siteSettings.site_title_hi,
        alternateName: siteSettings.site_tagline_en,
        url: siteBaseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteBaseUrl}/assets/logo-512x512.svg`,
        },
        ...(siteSettings.contact_phone || siteSettings.contact_email
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                ...(siteSettings.contact_phone
                  ? { telephone: siteSettings.contact_phone }
                  : {}),
                ...(siteSettings.contact_email
                  ? { email: siteSettings.contact_email }
                  : {}),
                contactType: "editorial",
                availableLanguage: ["Hindi", "English"],
              },
            }
          : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        name: siteSettings.site_title_hi,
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

  const hasRegionalArticles = Object.values(data.regionalArticlesBySlug).some(
    (list) => list.length > 0
  );

  return (
    <main className="space-y-12 md:space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      <h1 className="sr-only">
        {siteSettings.site_title_hi} ({siteSettings.site_tagline_en})
      </h1>

      {!data.primaryLead ? (
        <section className="mx-auto max-w-2xl rounded-2xl border border-rule bg-surface p-8 text-center space-y-4">
          <p className="meta-mono text-[11px] text-accent-dark" lang="en">
            {siteSettings.site_tagline_en}
          </p>
          <h2 className="hindi-matra-safe text-2xl font-extrabold text-ink md:text-3xl">
            {siteSettings.site_title_hi}
          </h2>
          <p className="text-sm leading-[1.8] text-muted md:text-base">
            अभी कोई समाचार प्रकाशित नहीं हुआ है। ताज़ा अपडेट के लिए कुछ देर बाद पुनः देखें।
          </p>
        </section>
      ) : (
        <>
          <HeroCluster
            primaryLead={data.primaryLead}
            secondaryLeads={data.secondaryLeads}
            latestWire={data.latestWire}
            showLatestWire={siteSettings.show_latest_wire}
          />

          {siteSettings.show_regional_section && hasRegionalArticles ? (
            <RegionalSwitcher
              regions={data.regionalTabs}
              articlesBySlug={data.regionalArticlesBySlug}
            />
          ) : null}

          {siteSettings.show_trending_section &&
          data.trendingStories.length > 0 ? (
            <TrendingStrip stories={data.trendingStories} />
          ) : null}

          {data.categoryModules.map((mod, index) => (
            <CategoryModule
              key={mod.key}
              title_hi={mod.title_hi}
              slug_en={mod.slug_en}
              featured={mod.featured}
              compact={mod.compact}
              indexLabel={`04.${index + 1}`}
            />
          ))}

          {siteSettings.show_opinion_section &&
          data.opinionAndExplainers.length > 0 ? (
            <section aria-labelledby="analysis-heading" className="space-y-5">
              <div className="section-heading">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="meta-mono text-muted" lang="en">
                    05
                  </span>
                  <h2 id="analysis-heading" className="section-title">
                    संपादकीय एवं विश्लेषण
                    <span className="text-accent" aria-hidden="true">.</span>
                  </h2>
                </div>

                <Link href="/category/politics" className="section-link">
                  <span>सभी विश्लेषण</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {data.opinionAndExplainers.map((item) => (
                  <article key={item.id}>
                    <Link
                      href={getArticleHref(item)}
                      className="group flex h-full flex-col justify-between gap-4 rounded-xl border border-rule bg-surface p-5 shadow-[0_1px_3px_rgba(18,18,18,0.03)] transition-colors duration-150 hover:border-accent/55 hover:bg-panel/35 dark:shadow-none sm:p-6"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2 border-b border-rule pb-2.5 text-[13px] font-semibold text-muted">
                          <span className="font-bold text-accent-dark">
                            {item.author?.name_hi || "संपादकीय डेस्क"}
                          </span>
                          <time dateTime={item.published_at}>
                            {formatRelativeHindi(item.published_at)}
                          </time>
                        </div>

                        <div className="mt-3 flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="accent-serif text-3xl leading-none text-accent select-none"
                          >
                            “
                          </span>
                          <h3 className="text-[18px] font-bold leading-[1.45] text-ink transition-colors group-hover:text-accent-dark">
                            {item.title_hi}
                          </h3>
                        </div>

                        <p className="mt-2.5 text-sm leading-[1.75] text-muted">
                          {item.summary_hi}
                        </p>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
