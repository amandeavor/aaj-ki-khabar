import { SITE_CONFIG } from "@/config/site";
import { getHomepageData } from "@/lib/cms/repository";
import { buildRssFeedXml } from "@/lib/seo/rss";

export const revalidate = 300;

export async function GET() {
  try {
    const homepage = await getHomepageData();
    const xml = buildRssFeedXml({
      title: `${homepage.siteSettings.site_title_hi} — ताज़ा हिंदी समाचार`,
      description: homepage.siteSettings.footer_about_hi || SITE_CONFIG.taglineHi,
      selfPath: "/rss.xml",
      linkPath: "/",
      articles: homepage.latestWire,
    });

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("[RSS Feed] Upstream CMS failure:", error);
    return new Response("Upstream CMS temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
