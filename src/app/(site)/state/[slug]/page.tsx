import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";
import { PaginatedArchiveView } from "@/components/ui/PaginatedArchiveView";
import {
  getAllRegions,
  getArticlesByRegion,
  getSiteSettings,
} from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 300;

interface StatePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: StatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const { region } = await getArticlesByRegion(slug, page);

  if (!region) {
    notFound();
  }

  const cleanSlug = stegaClean(region.slug_en);
  const canonical =
    page > 1
      ? `${siteBaseUrl}/state/${cleanSlug}?page=${page}`
      : `${siteBaseUrl}/state/${cleanSlug}`;

  const heading = region.archive_title_hi?.trim() || `${region.name_hi} समाचार`;
  const description =
    stegaClean(region.seo_description) ||
    `${stegaClean(region.name_hi)} की ताज़ा हिंदी खबरें, शहरवार अपडेट और प्रमुख समाचार।`;

  return {
    title: `${stegaClean(heading)}${page > 1 ? ` - पृष्ठ ${page}` : ""}`,
    description,
    alternates: { canonical },
  };
}

export default async function StatePage({
  params,
  searchParams,
}: StatePageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const siteSettings = await getSiteSettings();
  const [{ region, results }, allRegions] = await Promise.all([
    getArticlesByRegion(slug, page, siteSettings.archive_layout.posts_per_page),
    getAllRegions(),
  ]);

  if (!region) {
    notFound();
  }

  const heading =
    region.archive_title_hi?.trim() || `${region.name_hi} की ताज़ा ख़बरें`;

  const topStates = allRegions.filter((item) => !item.parent_id);
  const currentRegionId = stegaClean(region.id);
  const parentStateId = region.parent_id
    ? stegaClean(region.parent_id)
    : currentRegionId;
  const activeState = topStates.find(
    (s) => stegaClean(s.id) === parentStateId
  );
  const childDistricts = allRegions.filter(
    (item) => item.parent_id && stegaClean(item.parent_id) === parentStateId
  );

  const regionSlug = stegaClean(region.slug_en);
  const regionUrl = `${siteBaseUrl}/state/${regionSlug}`;
  const regionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: stegaClean(heading),
        description: stegaClean(region.seo_description),
        url: regionUrl,
        inLanguage: "hi-IN",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "होम", item: siteBaseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: stegaClean(region.name_hi),
            item: regionUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(regionJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="space-y-2 border border-rule bg-surface p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 meta-mono text-[10px] text-muted">
            [ STATE / राज्य ]
          </span>
          {topStates.map((item) => {
            const itemSlug = stegaClean(item.slug_en);
            const isCurrent = stegaClean(item.id) === parentStateId;
            return (
              <Link
                key={stegaClean(item.id) || itemSlug}
                href={`/state/${itemSlug}`}
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
                  isCurrent
                    ? "border-ink bg-ink text-surface dark:border-accent dark:bg-accent dark:text-[#FAF8F3]"
                    : "border-rule-strong bg-surface text-ink hover:border-accent hover:text-accent-dark"
                }`}
              >
                {item.name_hi}
              </Link>
            );
          })}
        </div>

        {childDistricts.length > 0 && activeState ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-2.5">
            <span className="mr-1 meta-mono text-[10px] text-muted">
              [ {activeState.name_hi} / जिले ]
            </span>
            <Link
              href={`/state/${stegaClean(activeState.slug_en)}`}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                currentRegionId === parentStateId
                  ? "border-accent bg-accent text-[#FAF8F3]"
                  : "border-rule-strong bg-surface text-ink hover:border-accent hover:text-accent-dark"
              }`}
            >
              सभी
            </Link>
            {childDistricts.map((district) => {
              const distSlug = stegaClean(district.slug_en);
              const isDistCurrent = stegaClean(district.id) === currentRegionId;
              return (
                <Link
                  key={stegaClean(district.id) || distSlug}
                  href={`/state/${distSlug}`}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    isDistCurrent
                      ? "border-accent bg-accent text-[#FAF8F3]"
                      : "border-rule-strong bg-surface text-ink hover:border-accent hover:text-accent-dark"
                  }`}
                >
                  {district.name_hi}
                </Link>
              );
            })}
          </div>
        ) : null}
      </div>

      <PaginatedArchiveView
        title={heading}
        description={region.seo_description}
        basePath={`/state/${stegaClean(region.slug_en)}`}
        results={results}
        breadcrumbLabel={region.name_hi}
        layoutStyle={siteSettings.archive_layout.style}
        showDescription={siteSettings.archive_layout.show_description}
      />
    </div>
  );
}
