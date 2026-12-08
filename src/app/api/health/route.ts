import { NextResponse } from "next/server";
import { sanityClient } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/lib/sanity/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();

  if (!isSanityConfigured || !sanityClient) {
    return NextResponse.json(
      {
        status: "ok",
        runtime: "ok",
        sanity: "unconfigured",
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  try {
    await Promise.race([
      sanityClient.fetch<string>("now()", {}, { cache: "no-store" }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Sanity health timeout")), 4000)
      ),
    ]);

    return NextResponse.json(
      {
        status: "ok",
        runtime: "ok",
        sanity: "connected",
        latencyMs: Date.now() - started,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        runtime: "ok",
        sanity: "unreachable",
        latencyMs: Date.now() - started,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
