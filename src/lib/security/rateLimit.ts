import crypto from "node:crypto";
import type { NextRequest } from "next/server";

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/**
 * Constant-time secret comparison without leaking secret length.
 */
export function constantTimeMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = crypto.createHash("sha256").update(provided, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Bounded per-isolate sliding-window rate limiter safe for serverless/Workers.
 * For global cross-PoP enforcement, pair with Cloudflare WAF Rate Limiting rules.
 */
export function createRateLimiter({
  windowMs,
  maxRequests,
  maxKeys = 1000,
}: {
  windowMs: number;
  maxRequests: number;
  maxKeys?: number;
}) {
  const buckets = new Map<string, number[]>();

  return function isRateLimited(key: string): boolean {
    const now = Date.now();
    const cutoff = now - windowMs;

    const existing = buckets.get(key);
    const active = existing ? existing.filter((ts) => ts > cutoff) : [];

    if (active.length >= maxRequests) {
      buckets.set(key, active);
      return true;
    }

    active.push(now);
    buckets.set(key, active);

    if (buckets.size > maxKeys) {
      for (const [bucketKey, timestamps] of buckets) {
        if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= cutoff) {
          buckets.delete(bucketKey);
        }
      }
      if (buckets.size > maxKeys) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
    }

    return false;
  };
}
