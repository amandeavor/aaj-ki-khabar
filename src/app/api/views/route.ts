import { type NextRequest, NextResponse } from "next/server";
import {
  constantTimeMatch,
  createRateLimiter,
  getClientIp,
} from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

const SLUG_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9/_-]{0,159}$/;
const MAX_TITLE_LENGTH = 200;
const isPostRateLimited = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 60,
});

function sanitizeTitle(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  const value = cleaned || fallback || "Untitled";
  return value.slice(0, MAX_TITLE_LENGTH);
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

interface MinimalD1 {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

interface D1RestStatement {
  sql: string;
  params: unknown[];
}

function createRestD1(): MinimalD1 | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN?.trim();

  if (!accountId || !databaseId || !apiToken) {
    return null;
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;

  async function runQuery<T>(sql: string, params: unknown[]): Promise<T[]> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`D1 REST HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      success?: boolean;
      errors?: Array<{ message?: string }>;
      result?: Array<{ results?: T[] }>;
    };

    if (!json.success) {
      const msg = json.errors?.[0]?.message || "D1 REST query failed";
      throw new Error(msg);
    }

    return json.result?.[0]?.results ?? [];
  }

  function makeStatement(sql: string, params: unknown[] = []): D1PreparedStatement & D1RestStatement {
    return {
      sql,
      params,
      bind(...values: unknown[]) {
        return makeStatement(sql, values);
      },
      async first<T = unknown>() {
        const rows = await runQuery<T>(sql, params);
        return rows[0] ?? null;
      },
      async all<T = unknown>() {
        const results = await runQuery<T>(sql, params);
        return { results };
      },
      async run() {
        await runQuery(sql, params);
        return {};
      },
    };
  }

  return {
    prepare(sql: string) {
      return makeStatement(sql);
    },
    async batch(statements: D1PreparedStatement[]) {
      return Promise.all(
        statements.map((stmt) => {
          const rest = stmt as unknown as D1RestStatement;
          return runQuery(rest.sql, rest.params ?? []);
        })
      );
    },
  };
}

async function getDB(): Promise<{
  db: MinimalD1 | null;
  cf?: { city?: string; region?: string; country?: string };
}> {
  if (process.env.VERCEL) {
    return { db: createRestD1() };
  }
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx.env as { VIEWS_DB?: MinimalD1 } | undefined;
    const cf = ctx.cf as
      | { city?: string; region?: string; country?: string }
      | undefined;
    return { db: env?.VIEWS_DB ?? createRestD1(), cf };
  } catch {
    return { db: createRestD1() };
  }
}

function safeDecodeHeader(value: string | null | undefined): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

function formatLocation(
  request: NextRequest,
  cf?: { city?: string; region?: string; country?: string }
): string {
  const city = safeDecodeHeader(
    cf?.city ||
      request.headers.get("cf-ipcity") ||
      request.headers.get("x-vercel-ip-city")
  );
  const region = safeDecodeHeader(
    cf?.region ||
      request.headers.get("cf-region") ||
      request.headers.get("x-vercel-ip-country-region")
  );
  const country = safeDecodeHeader(
    cf?.country ||
      request.headers.get("cf-ipcountry") ||
      request.headers.get("x-vercel-ip-country")
  );

  if (city && region) return `${city}, ${region}`;
  if (city && country) return `${city}, ${country}`;
  if (region && country) return `${region}, ${country}`;
  if (country) return country;
  return "Unknown";
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug")?.trim();

  if (slug && !SLUG_PATTERN.test(slug)) {
    return NextResponse.json(
      { error: "Invalid slug" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Gate global analytics behind VIEWS_ADMIN_TOKEN; fail closed in production if unset.
  const adminToken = process.env.VIEWS_ADMIN_TOKEN?.trim() || "";
  if (!slug) {
    if (!adminToken) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: "Analytics endpoint disabled: configure VIEWS_ADMIN_TOKEN" },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }
    } else {
      const provided =
        request.headers.get("x-views-token")?.trim() ||
        request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
        "";
      if (!constantTimeMatch(provided, adminToken)) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401, headers: { "Cache-Control": "no-store" } }
        );
      }
    }
  }

  const { db } = await getDB();

  if (!db) {
    return NextResponse.json(
      slug ? { slug, views: 0 } : { totalViews: 0, topCities: [], topArticles: [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    if (slug) {
      const row = await db
        .prepare("SELECT views FROM article_views WHERE slug = ?")
        .bind(slug)
        .first<{ views: number }>();
      return NextResponse.json(
        { slug, views: row?.views ?? 0 },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const [totalRow, citiesRes, articlesRes] = await Promise.all([
      db
        .prepare("SELECT COALESCE(SUM(views), 0) AS total FROM article_views")
        .first<{ total: number }>(),
      db
        .prepare(
          "SELECT location, views FROM city_views ORDER BY views DESC LIMIT 50"
        )
        .all<{ location: string; views: number }>(),
      db
        .prepare(
          "SELECT slug, title, views, last_viewed_at AS lastViewedAt FROM article_views ORDER BY views DESC LIMIT 100"
        )
        .all<{
          slug: string;
          title: string;
          views: number;
          lastViewedAt: string;
        }>(),
    ]);

    return NextResponse.json(
      {
        totalViews: totalRow?.total ?? 0,
        topCities: citiesRes.results ?? [],
        topArticles: articlesRes.results ?? [],
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[API /views] GET error:", err);
    return NextResponse.json(
      { error: "Failed to read views" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  // Reject cross-origin POSTs when an Origin header is supplied
  const origin = request.headers.get("origin")?.trim();
  if (origin) {
    let allowed = false;
    try {
      const originUrl = new URL(origin);
      const reqHost = request.headers.get("host")?.toLowerCase() || "";
      const siteHost = new URL(
        process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.tazasamacharlive.com"
      ).host.toLowerCase();
      allowed =
        originUrl.host.toLowerCase() === reqHost ||
        originUrl.host.toLowerCase() === siteHost;
    } catch {
      allowed = false;
    }
    if (!allowed) {
      return NextResponse.json(
        { error: "Forbidden cross-origin request" },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const ip = getClientIp(request);
  if (isPostRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many view requests" },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    let body: { slug?: unknown; title?: unknown } = {};
    try {
      const text = await request.text();
      if (text) {
        if (text.length > 2048) {
          return NextResponse.json(
            { error: "Payload too large" },
            { status: 413, headers: { "Cache-Control": "no-store" } }
          );
        }
        body = JSON.parse(text) as { slug?: unknown; title?: unknown };
      }
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const rawSlug =
      typeof body.slug === "string"
        ? body.slug
        : request.nextUrl.searchParams.get("slug") || "";
    const slug = rawSlug.trim();

    if (!slug || !SLUG_PATTERN.test(slug)) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }

    const rawTitle =
      typeof body.title === "string"
        ? body.title
        : request.nextUrl.searchParams.get("title") || "";
    const title = sanitizeTitle(rawTitle, slug);

    // Prevent arbitrary non-existent slugs from polluting D1 when Sanity is configured
    const { sanityClient } = await import("@/lib/sanity/client");
    if (sanityClient) {
      const exists = await sanityClient
        .fetch<number>(
          `count(*[_type == "article" && (slug_en.current == $slug || _id == $slug)])`,
          { slug },
          { next: { revalidate: 300, tags: [`article:${slug}`] } }
        )
        .catch(() => 1);
      if (exists === 0) {
        return NextResponse.json(
          { error: "Article not found" },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    const { db, cf } = await getDB();
    const location = formatLocation(request, cf);

    if (!db) {
      return NextResponse.json({ slug, views: 1, location });
    }

    const now = new Date().toISOString();
    await db.batch([
      db
        .prepare(
          `INSERT INTO article_views (slug, title, views, last_viewed_at)
           VALUES (?, ?, 1, ?)
           ON CONFLICT(slug) DO UPDATE SET
             title = excluded.title,
             views = article_views.views + 1,
             last_viewed_at = excluded.last_viewed_at`
        )
        .bind(slug, title, now),
      db
        .prepare(
          `INSERT INTO city_views (location, views)
           VALUES (?, 1)
           ON CONFLICT(location) DO UPDATE SET
             views = city_views.views + 1`
        )
        .bind(location),
    ]);

    const row = await db
      .prepare("SELECT views FROM article_views WHERE slug = ?")
      .bind(slug)
      .first<{ views: number }>();

    return NextResponse.json(
      { slug, views: row?.views ?? 1, location },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[API /views] POST error:", err);
    return NextResponse.json(
      { error: "Failed to record view" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
