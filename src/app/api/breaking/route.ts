import { NextResponse } from "next/server";
import { getBreakingTickers } from "@/lib/cms/repository";

export const revalidate = 60;

export async function GET() {
  try {
    const tickers = await getBreakingTickers();
    return NextResponse.json(
      {
        tickers,
        ticker: tickers[0] ?? null,
        checkedAt: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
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
