import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

function getSafeRedirectTarget(requestUrl: string, referer: string | null): URL {
  const reqOrigin = new URL(requestUrl).origin;
  if (referer) {
    try {
      const parsed = new URL(referer);
      if (parsed.origin === reqOrigin) {
        return new URL(`${parsed.pathname}${parsed.search}`, reqOrigin);
      }
    } catch {
      // Ignore malformed referer
    }
  }
  return new URL("/", reqOrigin);
}

export async function POST(request: Request) {
  const dm = await draftMode();
  dm.disable();
  const target = getSafeRedirectTarget(
    request.url,
    request.headers.get("referer")
  );
  return NextResponse.redirect(target, { status: 303 });
}

export async function GET(request: Request) {
  const dm = await draftMode();
  dm.disable();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
