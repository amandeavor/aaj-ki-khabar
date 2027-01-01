import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import {
  getAllCategories,
  getAllPublishedPageSlugs,
  getCmsPageBySlug,
  getRedirectForPath,
} from "@/lib/cms/repository";
import { isDraftPreviewActive } from "@/lib/sanity/client";
import { isValidHttpOrRelativeUrl } from "@/lib/urls";
import { siteBaseUrl } from "@/lib/sanity/env";

export const revalidate = 60;

interface StandalonePageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  const pages = await getAllPublishedPageSlugs();
  const staticBuiltins = new Set([
    "about",
    "contact",
    "editorial-policy",
    "corrections-policy",
    "grievance-officer",
    "privacy-policy",
    "terms",
    "disclaimer",
  ]);
  return pages
    .filter((p) => !staticBuiltins.has(p.slug_en))
    .map((p) => ({ category: p.slug_en }));
}

export async function generateMetadata({
  params,
}: StandalonePageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const [page, inPreview] = await Promise.all([
    getCmsPageBySlug(slug),
    isDraftPreviewActive(),
  ]);

  if (!page) {
    return {
      title: "पृष्ठ नहीं मिला",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: stegaClean(page.seo_title || page.title_hi),
    description: stegaClean(page.seo_description || page.subtitle_hi),
    alternates: {
      canonical: `${siteBaseUrl}/${stegaClean(page.slug_en)}`,
    },
    ...(inPreview ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function StandaloneCmsPage({ params }: StandalonePageProps) {
  const { category: slug } = await params;

  const page = await getCmsPageBySlug(slug);
  if (page) {
    return <CmsPageView page={page} />;
  }

  // Check if a CMS redirect exists for /<slug>
  const redirectRule = await getRedirectForPath(`/${slug}`);
  const safeTarget = redirectRule?.to_path?.trim() || "";
  if (
    safeTarget.startsWith("/") &&
    !safeTarget.startsWith("//") &&
    isValidHttpOrRelativeUrl(safeTarget)
  ) {
    if (redirectRule!.permanent) {
      permanentRedirect(safeTarget);
    }
    redirect(safeTarget);
  }

  // If visitor hits /<category-slug> directly, redirect cleanly to /category/<slug>
  const categories = await getAllCategories();
  if (categories.some((c) => c.slug_en === slug)) {
    permanentRedirect(`/category/${slug}`);
  }

  notFound();
}
