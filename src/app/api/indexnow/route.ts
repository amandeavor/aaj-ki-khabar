import { type NextRequest, NextResponse } from "next/server";
import {
  constantTimeMatch,
  createRateLimiter,
  getClientIp,
} from "@/lib/security/rateLimit";
import { submitUrlsToIndexNow } from "@/lib/seo/indexnow";

const isRateLimited = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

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
