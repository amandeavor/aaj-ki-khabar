import { SITE_CONFIG } from "@/config/site";

export interface IndexNowResult {
  attempted: boolean;
  ok: boolean;
  submittedCount: number;
  status?: number;
  error?: string;
}

export async function submitUrlsToIndexNow(
  urls: string[]
): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim() || "";
  if (!key) {
    return { attempted: false, ok: false, submittedCount: 0, error: "INDEXNOW_KEY not set" };
  }

  let siteHost = "";
  try {
    siteHost = new URL(SITE_CONFIG.baseUrl).hostname;
  } catch {
    return { attempted: false, ok: false, submittedCount: 0, error: "Invalid site base URL" };
  }

  const validUrls = Array.from(
    new Set(
      urls.filter((u) => {
        try {
          const parsed = new URL(u);
          return parsed.hostname === siteHost;
        } catch {
          return false;
        }
      })
    )
  ).slice(0, 100);

  if (validUrls.length === 0) {
    return { attempted: false, ok: true, submittedCount: 0 };
  }

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: siteHost,
        key,
        keyLocation: `${SITE_CONFIG.baseUrl}/${key}.txt`,
        urlList: validUrls,
      }),
      signal: AbortSignal.timeout(4000),
    });

    return {
      attempted: true,
      ok: response.ok || response.status === 202,
      submittedCount: validUrls.length,
      status: response.status,
      ...(response.ok || response.status === 202
        ? {}
        : { error: `IndexNow HTTP ${response.status}` }),
    };
  } catch (err) {
    return {
      attempted: true,
      ok: false,
      submittedCount: validUrls.length,
      error: err instanceof Error ? err.message : "IndexNow request failed",
    };
  }
}
