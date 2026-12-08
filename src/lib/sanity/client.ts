import { createImageUrlBuilder } from "@sanity/image-url";
import { draftMode } from "next/headers";
import { createClient, type QueryParams } from "next-sanity";
import {
  isSanityConfigured,
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
  sanityReadToken,
} from "./env";

export class CmsUpstreamError extends Error {
  constructor(label: string, cause?: unknown) {
    super(
      `[CMS] Upstream error while fetching ${label}: ${
        cause instanceof Error ? cause.message : String(cause ?? "Unknown error")
      }`
    );
    this.name = "CmsUpstreamError";
  }
}

export const sanityClient = isSanityConfigured
  ? createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: sanityApiVersion,
      useCdn: false,
      token: sanityReadToken || undefined,
      perspective: "published",
      stega: {
        enabled: false,
        studioUrl: "/studio",
      },
    })
  : null;

export const previewSanityClient =
  isSanityConfigured && sanityReadToken
    ? createClient({
        projectId: sanityProjectId,
        dataset: sanityDataset,
        apiVersion: sanityApiVersion,
        useCdn: false,
        token: sanityReadToken,
        perspective: "drafts",
        stega: {
          enabled: true,
          studioUrl: "/studio",
        },
      })
    : null;

const imageBuilder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function urlForImage(source: unknown): string {
  if (!source) return "/images/news-placeholder.svg";
  if (typeof source === "string") return source;
  if (!imageBuilder) return "/images/news-placeholder.svg";
  return imageBuilder.image(source).auto("format").fit("max").url();
}

export async function isDraftPreviewActive(): Promise<boolean> {
  try {
    const dm = await draftMode();
    return dm.isEnabled;
  } catch {
    return false;
  }
}

export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = 15,
  tags = [],
  stega = true,
  allowPreview = true,
}: {
  query: string;
  params?: QueryParams;
  revalidate?: number | false;
  tags?: string[];
  stega?: boolean;
  allowPreview?: boolean;
}): Promise<T | null> {
  if (!sanityClient) {
    return null;
  }

  const inDraftMode = allowPreview ? await isDraftPreviewActive() : false;
  if (inDraftMode && previewSanityClient) {
    const client = stega
      ? previewSanityClient
      : previewSanityClient.withConfig({ stega: false });
    return client.fetch<T>(query, params, {
      cache: "no-store",
      next: { revalidate: 0 },
    });
  }

  const isDev = process.env.NODE_ENV === "development";
  const effectiveRevalidate = isDev ? 0 : revalidate;

  return sanityClient.fetch<T>(query, params, {
    cache: effectiveRevalidate === 0 ? "no-store" : undefined,
    next: {
      revalidate: effectiveRevalidate,
      tags,
    },
  });
}
