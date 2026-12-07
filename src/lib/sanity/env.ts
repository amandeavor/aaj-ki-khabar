export const sanityProjectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || "";

export const sanityDataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";

export const sanityApiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2026-02-01";

export const sanityReadToken = process.env.SANITY_API_READ_TOKEN?.trim() || "";

export const isSanityConfigured = Boolean(
  sanityProjectId && /^[a-z0-9-]+$/.test(sanityProjectId)
);

export const siteBaseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.tazasamacharlive.com"
).replace(/\/+$/, "");
