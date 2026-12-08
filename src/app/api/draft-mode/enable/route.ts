import { NextResponse } from "next/server";
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { sanityClient } from "@/lib/sanity/client";
import { sanityReadToken } from "@/lib/sanity/env";

const handler =
  sanityClient && sanityReadToken
    ? defineEnableDraftMode({
        client: sanityClient.withConfig({ token: sanityReadToken }),
      })
    : null;

export async function GET(request: Request) {
  if (!handler) {
    return NextResponse.json(
      {
        error:
          "Draft preview requires SANITY_API_READ_TOKEN and NEXT_PUBLIC_SANITY_PROJECT_ID to be configured.",
      },
      { status: 503 }
    );
  }
  return handler.GET(request);
}
