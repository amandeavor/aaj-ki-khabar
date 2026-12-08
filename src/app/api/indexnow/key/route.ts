import crypto from "node:crypto";
import { type NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const configuredKey = process.env.INDEXNOW_KEY?.trim() || "";
  const requestedKey = req.nextUrl.searchParams.get("key")?.trim() || "";

  if (!configuredKey || !requestedKey) {
    return new Response("Not Found", { status: 404 });
  }

  const a = Buffer.from(requestedKey, "utf8");
  const b = Buffer.from(configuredKey, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(configuredKey, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
