import { SITE_CONFIG } from "@/config/site";
import { getArticlesByCategory } from "@/lib/cms/repository";
import { buildRssFeedXml } from "@/lib/seo/rss";

export const revalidate = 300;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const { category, results } = await getArticlesByCategory(slug, 1, 20);
    if (!category) {
      return new Response("Category not found", { status: 404 });
    }

    const xml = buildRssFeedXml({
      title: `${category.name_hi} — ${SITE_CONFIG.nameHi}`,
      description:
        category.seo_description ||
        `${category.name_hi} की ताज़ा हिंदी खबरें और अपडेट।`,
      selfPath: `/category/${category.slug_en}/rss.xml`,
      linkPath: `/category/${category.slug_en}`,
      articles: results.items,
    });

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error(`[Category RSS "${slug}"] Upstream CMS failure:`, error);
    return new Response("Upstream CMS temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
