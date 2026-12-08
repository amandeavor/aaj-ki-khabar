import { SITE_CONFIG } from "@/config/site";

function normalizeAdSensePubId(raw: string): string | null {
  const cleaned = raw.trim().replace(/^ca-/i, "");
  if (!/^pub-\d{10,20}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export async function GET() {
  const pubId = normalizeAdSensePubId(
    SITE_CONFIG.monetization.adsensePublisherId
  );

  const body = pubId
    ? `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`
    : "# AdSense publisher ID (NEXT_PUBLIC_ADSENSE_PUBLISHER_ID) not configured yet.\n";

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
