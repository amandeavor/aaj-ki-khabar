import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginatedArchiveView } from "@/components/ui/PaginatedArchiveView";
import { getArticlesByCategory } from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 15;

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

  const { category, results } = await getArticlesByCategory(slug, page, 9);
  if (!category) {
    notFound();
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
