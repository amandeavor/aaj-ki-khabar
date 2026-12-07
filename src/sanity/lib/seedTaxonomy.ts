import type { SanityClient } from "sanity";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_DESK_AUTHOR,
  DEFAULT_REGIONS,
} from "@/data/defaults";

export interface TaxonomyOption {
  _id: string;
  name_hi: string;
  slug: string;
  kind: "category" | "region";
  display_order?: number;
  label: string;
}

export interface AuthorOption {
  _id: string;
  name_hi: string;
  name_en?: string;
  slug?: string;
}

export interface SeededTaxonomyResult {
  categories: TaxonomyOption[];
  regions: TaxonomyOption[];
  authors: AuthorOption[];
  createdCount: number;
  error?: string;
}

const ENGLISH_LABELS_BY_SLUG: Record<string, string> = {
  india: "India",
  politics: "Politics",
  sports: "Sports",
  entertainment: "Entertainment",
  business: "Business",
  tech: "Tech",
  uttarakhand: "Uttarakhand",
  "uttar-pradesh": "Uttar Pradesh",
  delhi: "Delhi",
  bihar: "Bihar",
  rajasthan: "Rajasthan",
  "madhya-pradesh": "Madhya Pradesh",
};

function formatTaxonomyLabel(nameHi: string, slug: string): string {
  const en = ENGLISH_LABELS_BY_SLUG[slug];
  if (en && nameHi && en.toLowerCase() !== nameHi.toLowerCase()) {
    return `${nameHi} — ${en}`;
  }
  return nameHi || en || slug;
}

let inflightSeed: Promise<SeededTaxonomyResult> | null = null;
let cachedLists: {
  categories: TaxonomyOption[];
  regions: TaxonomyOption[];
  authors: AuthorOption[];
} | null = null;

async function fetchTaxonomyData(client: SanityClient): Promise<{
  categories: TaxonomyOption[];
  regions: TaxonomyOption[];
  authors: AuthorOption[];
}> {
  const raw = await client.fetch<{
    terms: Array<{
      _id: string;
      name_hi: string;
      slug: string;
      kind: "category" | "region";
      display_order?: number;
    }>;
    authors: AuthorOption[];
  }>(/* groq */ `{
    "terms": *[_type == "categoryOrRegion" && !defined(parent_id) && !(_id in path("drafts.**"))] | order(display_order asc, name_hi asc) {
      _id,
      name_hi,
      "slug": slug_en.current,
      kind,
      display_order
    },
    "authors": *[_type == "author" && !(_id in path("drafts.**"))] | order(name_hi asc) {
      _id,
      name_hi,
      name_en,
      "slug": slug.current
    }
  }`);

  const terms = (raw?.terms ?? []).map((t) => ({
    ...t,
    label: formatTaxonomyLabel(t.name_hi, t.slug),
  }));

  const categories = terms.filter((t) => t.kind === "category");
  const regions = terms.filter((t) => t.kind === "region");
  const authors = raw?.authors ?? [];

  cachedLists = { categories, regions, authors };
  return { categories, regions, authors };
}

export async function ensureStarterTaxonomy(
  client: SanityClient,
  options?: { force?: boolean }
): Promise<SeededTaxonomyResult> {
  if (!options?.force && cachedLists && cachedLists.categories.length > 0 && cachedLists.regions.length > 0 && cachedLists.authors.length > 0) {
    return { ...cachedLists, createdCount: 0 };
  }

  if (inflightSeed && !options?.force) {
    return inflightSeed;
  }

  inflightSeed = (async () => {
    try {
      const initial = await fetchTaxonomyData(client);
      const takenCatSlugs = new Set(initial.categories.map((c) => c.slug));
      const takenRegSlugs = new Set(initial.regions.map((r) => r.slug));
      const takenAuthorSlugs = new Set(
        initial.authors.map((a) => a.slug).filter(Boolean)
      );

      const tx = client.transaction();
      let createdCount = 0;

      for (const cat of DEFAULT_CATEGORIES) {
        if (takenCatSlugs.has(cat.slug_en)) continue;
        tx.createIfNotExists({
          _id: cat.id,
          _type: "categoryOrRegion",
          name_hi: cat.name_hi,
          slug_en: { _type: "slug", current: cat.slug_en },
          kind: "category",
          seo_description: cat.seo_description ?? "",
          display_order: cat.display_order,
        });
        createdCount += 1;
      }

      for (const reg of DEFAULT_REGIONS) {
        if (takenRegSlugs.has(reg.slug_en)) continue;
        tx.createIfNotExists({
          _id: reg.id,
          _type: "categoryOrRegion",
          name_hi: reg.name_hi,
          slug_en: { _type: "slug", current: reg.slug_en },
          kind: "region",
          seo_description: reg.seo_description ?? "",
          display_order: reg.display_order,
        });
        createdCount += 1;
      }

      if (!takenAuthorSlugs.has(DEFAULT_DESK_AUTHOR.slug)) {
        tx.createIfNotExists({
          _id: DEFAULT_DESK_AUTHOR.id,
          _type: "author",
          name_hi: DEFAULT_DESK_AUTHOR.name_hi,
          name_en: DEFAULT_DESK_AUTHOR.name_en,
          slug: { _type: "slug", current: DEFAULT_DESK_AUTHOR.slug },
          designation_hi: DEFAULT_DESK_AUTHOR.designation_hi,
        });
        createdCount += 1;
      }

      if (createdCount === 0) {
        return { ...initial, createdCount: 0 };
      }

      await tx.commit();
      const refreshed = await fetchTaxonomyData(client);
      return { ...refreshed, createdCount };
    } catch (err) {
      const fallback = await fetchTaxonomyData(client).catch(() => ({
        categories: [],
        regions: [],
        authors: [],
      }));
      return {
        ...fallback,
        createdCount: 0,
        error: err instanceof Error ? err.message : "Could not load taxonomy",
      };
    } finally {
      inflightSeed = null;
    }
  })();

  return inflightSeed;
}
