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

export const revalidate = 15;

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
    return { title: "राज्य नहीं मिला" };
  }

  const canonical =
    page > 1
      ? `${siteBaseUrl}/state/${slug}?page=${page}`
      : `${siteBaseUrl}/state/${slug}`;

  const heading = region.archive_title_hi?.trim() || `${region.name_hi} समाचार`;

  return {
    title: `${stegaClean(heading)}${page > 1 ? ` - पृष्ठ ${page}` : ""}`,
    description: stegaClean(region.seo_description),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border border-rule bg-surface p-3.5">
        <span className="mr-1 meta-mono text-[10px] text-muted">
          [ STATE / राज्य ]
        </span>
        {allRegions.map((item) => {
          const itemSlug = stegaClean(item.slug_en);
          const isCurrent = itemSlug === stegaClean(region.slug_en);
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
