import { NextResponse } from "next/server";
import { getBreakingTicker } from "@/lib/cms/repository";

export const revalidate = 10;

export async function GET() {
  try {
    const ticker = await getBreakingTicker();
    return NextResponse.json(
      { ticker, checkedAt: new Date().toISOString() },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=10, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("[API /breaking] Failed to fetch ticker:", error);
    return NextResponse.json(
      { error: "Upstream CMS unavailable" },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
