import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaginatedArchiveView } from "@/components/ui/PaginatedArchiveView";
import { getAllRegions, getArticlesByRegion } from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 60;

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

  return {
    title: `${region.name_hi} समाचार${page > 1 ? ` - पृष्ठ ${page}` : ""}`,
    description: region.seo_description,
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

  const [{ region, results }, allRegions] = await Promise.all([
    getArticlesByRegion(slug, page, 3),
    Promise.resolve(getAllRegions()),
  ]);

  if (!region) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-rule bg-surface p-3.5">
        <span className="text-xs font-bold text-muted mr-1">
          राज्य चुनें:
        </span>
        {allRegions.map((item) => (
          <Link
            key={item.id}
            href={`/state/${item.slug_en}`}
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
              item.slug_en === region.slug_en
                ? "border-charcoal bg-charcoal text-white dark:border-accent dark:bg-accent dark:text-canvas"
                : "border-rule bg-panel text-ink hover:border-accent hover:text-accent"
            }`}
          >
            {item.name_hi}
          </Link>
        ))}
      </div>

      <PaginatedArchiveView
        title={`${region.name_hi} की ताज़ा ख़बरें`}
        description={region.seo_description}
        basePath={`/state/${region.slug_en}`}
        results={results}
        breadcrumbLabel={region.name_hi}
      />
    </div>
  );
}
