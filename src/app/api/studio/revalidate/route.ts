import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Lightweight same-origin revalidation endpoint called by Sanity Studio actions
 * (Publish / Unpublish / Delete) so newly published or removed articles appear immediately.
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json({ error: "Cross-origin forbidden" }, { status: 403 });
  }

  let body: { slug?: string; category?: string; region?: string } = {};
  try {
    body = (await req.json()) as {
      slug?: string;
      category?: string;
      region?: string;
    };
  } catch {
    // Empty payload is fine
  }

  const tags = [
    "homepage",
    "siteSettings",
    "article",
    "category",
    "region",
    "author",
    "news-sitemap",
    "sitemap",
  ];
  if (body.slug) tags.push(`article:${body.slug}`);
  if (body.category) tags.push(`category:${body.category}`);
  if (body.region) tags.push(`region:${body.region}`);

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  revalidatePath("/", "layout");
  revalidatePath("/news-sitemap.xml");
  if (body.category) revalidatePath(`/category/${body.category}`);
  if (body.region) revalidatePath(`/state/${body.region}`);
  if (body.category && body.slug) {
    revalidatePath(`/${body.category}/${body.slug}`);
  }

  return NextResponse.json({ revalidated: true, timestamp: Date.now() });
}
