import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { siteBaseUrl } from "@/lib/sanity/env";

interface RevalidateWebhookPayload {
  _id?: string;
  _type?: string;
  slug?: string;
  slug_en?: { current?: string } | string;
  category?: string;
  region?: string;
  author?: string;
  tags?: string[];
  type?: string;
}

// Simple in-memory sliding-window rate limiter (per IP, 30 req / 60s)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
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

function verifyHmacSha256(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;

  const provided = signatureHeader.trim().replace(/^sha256=/i, "");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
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
          files: urls,
          tags: cacheTags,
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

  const secret = process.env.REVALIDATE_SECRET?.trim() || "";
  if (!secret) {
    return NextResponse.json(
      { error: "REVALIDATE_SECRET is not configured" },
      { status: 500 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");

  if (!verifyHmacSha256(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid HMAC-SHA256 webhook signature" },
      { status: 401 }
    );
  }

  let payload: RevalidateWebhookPayload = {};
  if (rawBody.trim()) {
    try {
      payload = JSON.parse(rawBody) as RevalidateWebhookPayload;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  }

  const tagsToRevalidate = new Set<string>([
    "homepage",
    "siteSettings",
    "news-sitemap",
    "sitemap",
    "article",
    "category",
    "region",
    "author",
  ]);

  const resolvedSlug =
    payload.slug ||
    (typeof payload.slug_en === "string"
      ? payload.slug_en
      : payload.slug_en?.current);

  if (resolvedSlug) {
    tagsToRevalidate.add(`article:${resolvedSlug}`);
  }
  if (payload.category) {
    tagsToRevalidate.add(`category:${payload.category}`);
  }
  if (payload.region) {
    tagsToRevalidate.add(`region:${payload.region}`);
  }
  if (payload.author) {
    tagsToRevalidate.add(`author:${payload.author}`);
  }
  if (Array.isArray(payload.tags)) {
    for (const tag of payload.tags) {
      if (typeof tag === "string" && tag.trim()) {
        tagsToRevalidate.add(tag.trim());
      }
    }
  }

  const revalidatedTags: string[] = [];
  for (const tag of tagsToRevalidate) {
    revalidateTag(tag, "max");
    revalidatedTags.push(tag);
  }

  // Also revalidate concrete paths for immediate App Router freshness
  revalidatePath("/");
  revalidatePath("/news-sitemap.xml");
  if (payload.category && payload.slug) {
    revalidatePath(`/${payload.category}/${payload.slug}`);
  }
  if (payload.category) {
    revalidatePath(`/category/${payload.category}`);
  }
  if (payload.region) {
    revalidatePath(`/state/${payload.region}`);
  }

  const urlsToPurge = [
    `${siteBaseUrl}/`,
    `${siteBaseUrl}/news-sitemap.xml`,
    ...(payload.category && payload.slug
      ? [`${siteBaseUrl}/${payload.category}/${payload.slug}`]
      : []),
    ...(payload.category ? [`${siteBaseUrl}/category/${payload.category}`] : []),
    ...(payload.region ? [`${siteBaseUrl}/state/${payload.region}`] : []),
  ];

  const cloudflareResult = await purgeCloudflareEdgeCache(
    urlsToPurge,
    revalidatedTags
  );

  return NextResponse.json({
    revalidated: true,
    tags: revalidatedTags,
    cloudflare: cloudflareResult,
    timestamp: new Date().toISOString(),
  });
}
