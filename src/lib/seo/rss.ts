import { SITE_CONFIG } from "@/config/site";
import { getArticlePath } from "@/lib/urls";
import type { Article } from "@/types/cms";

export function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsoluteUrl(urlOrPath: string): string {
  if (!urlOrPath) return `${SITE_CONFIG.baseUrl}/images/news-placeholder.svg`;
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    return urlOrPath;
  }
  return `${SITE_CONFIG.baseUrl}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;
}

function inferImageMimeType(url: string): string {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".svg")) return "image/svg+xml";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".avif")) return "image/avif";
  if (clean.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

export function buildRssFeedXml({
  title,
  description,
  selfPath,
  linkPath = "/",
  articles,
}: {
  title: string;
  description: string;
  selfPath: string;
  linkPath?: string;
  articles: Article[];
}): string {
  const selfUrl = escapeXmlText(`${SITE_CONFIG.baseUrl}${selfPath}`);
  const channelLink = escapeXmlText(`${SITE_CONFIG.baseUrl}${linkPath}`);
  const lastBuildDate = new Date().toUTCString();

  const itemsXml = articles
    .map((article) => {
      const articleUrl = escapeXmlText(
        `${SITE_CONFIG.baseUrl}${getArticlePath(article)}`
      );
      const pubDateObj = new Date(article.published_at);
      const pubDate = Number.isNaN(pubDateObj.getTime())
        ? lastBuildDate
        : pubDateObj.toUTCString();
      const rawImageUrl = toAbsoluteUrl(article.featured_image.asset_url);
      const imageUrl = escapeXmlText(rawImageUrl);
      const imageMime = inferImageMimeType(rawImageUrl);
      const categoryName = escapeXmlText(article.category.name_hi);
      const authorName = escapeXmlText(article.author.name_hi);

      return `    <item>
      <title>${escapeXmlText(article.title_hi)}</title>
      <link>${articleUrl}</link>
      <guid isPermaLink="true">${articleUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${categoryName}</category>
      <dc:creator>${authorName}</dc:creator>
      <description>${escapeXmlText(article.summary_hi)}</description>
      <enclosure url="${imageUrl}" type="${imageMime}" length="0" />
      <media:content url="${imageUrl}" medium="image" type="${imageMime}" />
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXmlText(title)}</title>
    <link>${channelLink}</link>
    <atom:link href="${selfUrl}" rel="self" type="application/rss+xml" />
    <description>${escapeXmlText(description)}</description>
    <language>hi-in</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`;
}
