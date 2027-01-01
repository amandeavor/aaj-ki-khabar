import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";
import { PaginatedArchiveView } from "@/components/ui/PaginatedArchiveView";
import { getArticlesByCategory, getSiteSettings } from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 300;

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
    notFound();
  }

  const cleanSlug = stegaClean(category.slug_en);
  const canonical =
    page > 1
      ? `${siteBaseUrl}/category/${cleanSlug}?page=${page}`
      : `${siteBaseUrl}/category/${cleanSlug}`;

  const heading = category.archive_title_hi?.trim() || `${category.name_hi} समाचार`;
  const description =
    stegaClean(category.seo_description) ||
    `${stegaClean(category.name_hi)} की ताज़ा हिंदी खबरें, विश्लेषण और प्रमुख अपडेट।`;

  return {
    title: `${stegaClean(heading)}${page > 1 ? ` - पृष्ठ ${page}` : ""}`,
    description,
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

  const siteSettings = await getSiteSettings();
  const { category, results } = await getArticlesByCategory(
    slug,
    page,
    siteSettings.archive_layout.posts_per_page
  );
  if (!category) {
    notFound();
  }

  const heading = category.archive_title_hi?.trim() || `${category.name_hi} समाचार`;
  const categorySlug = stegaClean(category.slug_en);
  const collectionUrl = `${siteBaseUrl}/category/${categorySlug}`;

  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: stegaClean(heading),
        description: stegaClean(category.seo_description),
        url: collectionUrl,
        inLanguage: "hi-IN",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "होम", item: siteBaseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: stegaClean(category.name_hi),
            item: collectionUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(categoryJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PaginatedArchiveView
        title={heading}
        description={category.seo_description}
        basePath={`/category/${categorySlug}`}
        results={results}
        breadcrumbLabel={category.name_hi}
        layoutStyle={siteSettings.archive_layout.style}
        showDescription={siteSettings.archive_layout.show_description}
      />
    </>
  );
}
