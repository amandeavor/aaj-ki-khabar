import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { siteBaseUrl } from "@/lib/sanity/env";
import { submitUrlsToIndexNow } from "@/lib/seo/indexnow";

interface SanityRevalidatePayload {
  _id?: string;
  _type?: string;
  _rev?: string;
  slug?: string;
  slug_en?: { current?: string } | string;
  section_slug?: string;
  category?: string;
  previous_category?: string;
  region?: string;
  author?: string;
  tags?: string[];
  operation?: "create" | "update" | "delete";
}

const EXPECTED_TYPES = new Set([
  "article",
  "siteSettings",
  "breakingTicker",
  "categoryOrRegion",
  "author",
  "page",
  "redirect",
]);

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const requestLogByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLogByIp.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestLogByIp.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLogByIp.set(ip, timestamps);
  return false;
}

function constantTimeMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function purgeCloudflareEdgeCache(
  urls: string[],
  cacheTags: string[]
): Promise<{ attempted: boolean; ok: boolean; error?: string }> {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();

  if (!zoneId || !apiToken) {
    return { attempted: false, ok: true };
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          files: urls.slice(0, 30),
          tags: cacheTags.slice(0, 30),
        }),
        signal: AbortSignal.timeout(4000),
      }
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("[Cloudflare Purge Error]", {
        status: response.status,
        body: errorText.slice(0, 300),
      });
      return { attempted: true, ok: false, error: `HTTP ${response.status}` };
    }

    return { attempted: true, ok: true };
  } catch (err) {
    console.error("[Cloudflare Purge Exception]", {
      message: err instanceof Error ? err.message : String(err),
    });
    return {
      attempted: true,
      ok: false,
      error: err instanceof Error ? err.message : "Unknown CDN error",
    };
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many revalidation requests" },
      { status: 429 }
    );
  }

  const secret =
    process.env.SANITY_REVALIDATE_SECRET?.trim() ||
    process.env.REVALIDATE_SECRET?.trim() ||
    "";

  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_REVALIDATE_SECRET is not configured" },
      { status: 500 }
    );
  }

  // Support either native Sanity webhook signature (parseBody) or direct shared header secret
  const headerSecret = req.headers.get("x-revalidate-secret")?.trim() || "";
  let body: SanityRevalidatePayload | null = null;

  if (headerSecret && constantTimeMatch(headerSecret, secret)) {
    try {
      body = (await req.json()) as SanityRevalidatePayload;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  } else {
    const parsed = await parseBody<SanityRevalidatePayload>(req, secret, true);
    if (!parsed.isValidSignature) {
      return NextResponse.json(
        { error: "Invalid Sanity webhook signature" },
        { status: 401 }
      );
    }
    body = parsed.body;
  }

  if (!body?._type) {
    return NextResponse.json(
      { error: "Missing _type in webhook payload" },
      { status: 400 }
    );
  }

  if (!EXPECTED_TYPES.has(body._type)) {
    return NextResponse.json({
      revalidated: false,
      ignored: true,
      reason: `Unhandled document type: ${body._type}`,
    });
  }

  const tagsToRevalidate = new Set<string>();
  const pathsToRevalidate = new Set<string>(["/"]);
  const indexNowUrls: string[] = [];

  const resolvedSlug =
    body.slug ||
    (typeof body.slug_en === "string"
      ? body.slug_en
      : body.slug_en?.current);
  const resolvedSection = body.section_slug || body.category || "india";

  switch (body._type) {
    case "article": {
      tagsToRevalidate.add("article");
      tagsToRevalidate.add("homepage");
      tagsToRevalidate.add("news-sitemap");
      tagsToRevalidate.add("sitemap");
      pathsToRevalidate.add("/news-sitemap.xml");
      pathsToRevalidate.add("/sitemap.xml");
      pathsToRevalidate.add("/rss.xml");

      if (resolvedSlug) {
        const articlePath = `/${resolvedSection}/${resolvedSlug}`;
        tagsToRevalidate.add(`article:${resolvedSlug}`);
        pathsToRevalidate.add(articlePath);
        if (body.operation !== "delete") {
          indexNowUrls.push(`${siteBaseUrl}${articlePath}`, `${siteBaseUrl}/`);
        }
      }
      if (body.category) {
        tagsToRevalidate.add(`category:${body.category}`);
        pathsToRevalidate.add(`/category/${body.category}`);
        pathsToRevalidate.add(`/category/${body.category}/rss.xml`);
      }
      if (body.previous_category && body.previous_category !== body.category) {
        tagsToRevalidate.add(`category:${body.previous_category}`);
        pathsToRevalidate.add(`/category/${body.previous_category}`);
        pathsToRevalidate.add(`/category/${body.previous_category}/rss.xml`);
        if (resolvedSlug) {
          pathsToRevalidate.add(`/${body.previous_category}/${resolvedSlug}`);
        }
      }
      if (body.region) {
        tagsToRevalidate.add(`region:${body.region}`);
        pathsToRevalidate.add(`/state/${body.region}`);
      }
      if (body.author) {
        tagsToRevalidate.add(`author:${body.author}`);
        pathsToRevalidate.add(`/author/${body.author}`);
      }
      break;
    }
    case "breakingTicker": {
      tagsToRevalidate.add("breakingTicker");
      tagsToRevalidate.add("homepage");
      pathsToRevalidate.add("/api/breaking");
      break;
    }
    case "siteSettings": {
      tagsToRevalidate.add("siteSettings");
      tagsToRevalidate.add("homepage");
      tagsToRevalidate.add("breakingTicker");
      revalidatePath("/", "layout");
      break;
    }
    case "page": {
      tagsToRevalidate.add("page");
      tagsToRevalidate.add("sitemap");
      pathsToRevalidate.add("/sitemap.xml");
      if (resolvedSlug) {
        tagsToRevalidate.add(`page:${resolvedSlug}`);
        pathsToRevalidate.add(`/${resolvedSlug}`);
      }
      break;
    }
    case "categoryOrRegion": {
      tagsToRevalidate.add("category");
      tagsToRevalidate.add("region");
      tagsToRevalidate.add("homepage");
      tagsToRevalidate.add("sitemap");
      pathsToRevalidate.add("/rss.xml");
      if (resolvedSlug) {
        tagsToRevalidate.add(`category:${resolvedSlug}`);
        tagsToRevalidate.add(`region:${resolvedSlug}`);
        pathsToRevalidate.add(`/category/${resolvedSlug}`);
        pathsToRevalidate.add(`/category/${resolvedSlug}/rss.xml`);
        pathsToRevalidate.add(`/state/${resolvedSlug}`);
      }
      break;
    }
    case "author": {
      tagsToRevalidate.add("author");
      tagsToRevalidate.add("sitemap");
      if (resolvedSlug) {
        tagsToRevalidate.add(`author:${resolvedSlug}`);
        pathsToRevalidate.add(`/author/${resolvedSlug}`);
      }
      break;
    }
    case "redirect": {
      tagsToRevalidate.add("redirect");
      break;
    }
  }

  if (Array.isArray(body.tags)) {
    for (const tag of body.tags) {
      if (typeof tag === "string" && tag.trim()) {
        tagsToRevalidate.add(tag.trim());
      }
    }
  }

  const revalidatedTags = Array.from(tagsToRevalidate);
  for (const tag of revalidatedTags) {
    revalidateTag(tag, "max");
  }

  const revalidatedPaths = Array.from(pathsToRevalidate);
  for (const path of revalidatedPaths) {
    revalidatePath(path);
  }

  const urlsToPurge = revalidatedPaths.map((p) => `${siteBaseUrl}${p}`);
  const [cloudflareResult, indexNowResult] = await Promise.all([
    purgeCloudflareEdgeCache(urlsToPurge, revalidatedTags),
    indexNowUrls.length > 0
      ? submitUrlsToIndexNow(indexNowUrls)
      : Promise.resolve({ attempted: false, ok: true, submittedCount: 0 }),
  ]);

  return NextResponse.json(
    {
      revalidated: true,
      documentType: body._type,
      tags: revalidatedTags,
      paths: revalidatedPaths,
      cloudflare: cloudflareResult,
      indexnow: indexNowResult,
      timestamp: new Date().toISOString(),
    },
    { status: cloudflareResult.ok ? 200 : 207 }
  );
}
