import { SITE_CONFIG } from "@/config/site";
import { getRecent48hArticles } from "@/lib/cms/repository";
import { toISTIsoString } from "@/lib/hindi";
import { getArticlePath } from "@/lib/urls";

export const revalidate = 300;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  try {
    const recentArticles = await getRecent48hArticles();
    const capped = recentArticles.slice(0, 1000);
    const pubName = escapeXml(SITE_CONFIG.nameHi);

    const urlNodes = capped
      .map((article) => {
        const loc = escapeXml(`${SITE_CONFIG.baseUrl}${getArticlePath(article)}`);
        const pubDate = escapeXml(toISTIsoString(article.published_at));
        const title = escapeXml(article.title_hi);

        return `  <url>
    <loc>${loc}</loc>
    <news:news>
      <news:publication>
        <news:name>${pubName}</news:name>
        <news:language>hi</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>`;

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("[News Sitemap] Upstream CMS failure:", error);
    return new Response("Upstream CMS temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
