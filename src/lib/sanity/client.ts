import { createClient, type QueryParams } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import {
  isSanityConfigured,
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
  sanityReadToken,
} from "./env";

export const sanityClient = isSanityConfigured
  ? createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: sanityApiVersion,
      useCdn: false,
      token: sanityReadToken || undefined,
      perspective: "published",
    })
  : null;

const imageBuilder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function urlForImage(source: unknown): string {
  if (!source) return "/images/news-placeholder.svg";
  if (typeof source === "string") return source;
  if (!imageBuilder) return "/images/news-placeholder.svg";
  return imageBuilder.image(source).auto("format").fit("max").url();
}

export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = 15,
  tags = [],
}: {
  query: string;
  params?: QueryParams;
  revalidate?: number | false;
  tags?: string[];
}): Promise<T | null> {
  if (!sanityClient) {
    return null;
  }

  return sanityClient.fetch<T>(query, params, {
    cache: revalidate === 0 ? "no-store" : undefined,
    next: {
      revalidate,
      tags,
    },
  });
}
