import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsImage } from "@/components/ui/NewsImage";
import { PaginatedArchiveView } from "@/components/ui/PaginatedArchiveView";
import {
  getAllVideoReports,
  getArticlesByCategory,
} from "@/lib/cms/repository";
import { formatRelativeHindi } from "@/lib/hindi";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 60;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const { category } = await getArticlesByCategory(slug, page);

  if (!category) {
    return { title: "श्रेणी नहीं मिली" };
  }

  const canonical =
    page > 1
      ? `${siteBaseUrl}/category/${slug}?page=${page}`
      : `${siteBaseUrl}/category/${slug}`;

  return {
    title: `${category.name_hi} समाचार${page > 1 ? ` - पृष्ठ ${page}` : ""}`,
    description: category.seo_description,
    alternates: { canonical },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const { category, results } = await getArticlesByCategory(slug, page, 6);
  if (!category) {
    notFound();
  }

  if (slug === "video") {
    const videos = getAllVideoReports();
    return (
      <main className="space-y-6">
        <header className="rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-5 md:p-6 space-y-2 shadow-xs">
          <h1 className="text-2xl md:text-3xl font-bold leading-[1.35] text-ink">
            {category.name_hi} समाचार एवं ग्राउंड रिपोर्ट
          </h1>
          <p className="text-sm md:text-base text-muted">
            {category.seo_description}
          </p>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {videos.map((video) => (
            <article
              key={video.id}
              className="group rounded-xl border border-rule bg-surface p-3 transition-shadow hover:shadow-md"
            >
              <a
                href={video.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-charcoal">
                  <NewsImage
                    src={video.thumbnail_url}
                    alt={video.title_hi}
                    width={640}
                    height={360}
                  />
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-0.5 font-brand text-[11px] font-bold text-white tabular-nums backdrop-blur-sm">
                    ▶ {video.duration_label}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-xs text-muted">
                  <span className="font-bold text-accent">
                    {video.category_hi}
                  </span>
                  <span aria-hidden="true">•</span>
                  <time dateTime={video.published_at}>
                    {formatRelativeHindi(video.published_at)}
                  </time>
                </div>
                <h2 className="mt-1 text-base font-semibold leading-[1.35] text-ink group-hover:text-accent">
                  {video.title_hi}
                </h2>
              </a>
            </article>
          ))}
        </section>
      </main>
    );
  }

  return (
    <PaginatedArchiveView
      title={`${category.name_hi} समाचार`}
      description={category.seo_description}
      basePath={`/category/${category.slug_en}`}
      results={results}
      breadcrumbLabel={category.name_hi}
    />
  );
}
