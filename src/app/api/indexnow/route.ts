import crypto from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { submitUrlsToIndexNow } from "@/lib/seo/indexnow";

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

function constantTimeMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many IndexNow requests" },
      { status: 429 }
    );
  }

  const secret =
    process.env.SANITY_REVALIDATE_SECRET?.trim() ||
    process.env.REVALIDATE_SECRET?.trim() ||
    "";

  if (!secret) {
    return NextResponse.json(
      { error: "Revalidation secret is not configured" },
      { status: 500 }
    );
  }

  const headerSecret =
    req.headers.get("x-revalidate-secret")?.trim() ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!constantTimeMatch(headerSecret, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { urls?: unknown } = {};
  try {
    body = (await req.json()) as { urls?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body.urls) || body.urls.length === 0) {
    return NextResponse.json(
      { error: "Provide a non-empty urls array" },
      { status: 400 }
    );
  }

  const urls = body.urls
    .filter((u): u is string => typeof u === "string" && u.trim().length > 0)
    .slice(0, 100);

  const result = await submitUrlsToIndexNow(urls);
  return NextResponse.json(result, {
    status: result.ok ? 200 : 502,
    headers: { "Cache-Control": "no-store" },
  });
}
