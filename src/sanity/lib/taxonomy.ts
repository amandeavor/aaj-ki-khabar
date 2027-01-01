import type { SanityClient } from "sanity";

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

export interface TaxonomyCatalog {
  categories: TaxonomyOption[];
  regions: TaxonomyOption[];
  authors: AuthorOption[];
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

let inflightRead: Promise<TaxonomyCatalog> | null = null;
let cachedCatalog: TaxonomyCatalog | null = null;
let cachedAtMs = 0;
const CACHE_TTL_MS = 10_000;

export function invalidateTaxonomyCache(): void {
  cachedCatalog = null;
  cachedAtMs = 0;
}

/**
 * Pure read-only taxonomy loader for Studio dropdowns.
 * Uses a short TTL cache so newly created states/categories appear quickly
 * without requiring a full browser reload.
 */
export async function fetchTaxonomyCatalog(
  client: SanityClient,
  options?: { force?: boolean }
): Promise<TaxonomyCatalog> {
  const isFresh = cachedCatalog && Date.now() - cachedAtMs < CACHE_TTL_MS;
  if (!options?.force && isFresh && cachedCatalog) {
    return cachedCatalog;
  }

  if (inflightRead && !options?.force) {
    return inflightRead;
  }

  inflightRead = (async () => {
    try {
      const raw = await client.fetch<{
        terms: Array<{
          _id: string;
          name_hi: string;
          slug?: string | null;
          kind: "category" | "region";
          display_order?: number;
          parent_name?: string | null;
          parent_slug?: string | null;
        }>;
        authors: AuthorOption[];
      }>(/* groq */ `{
        "terms": *[_type == "categoryOrRegion" && !(_id in path("drafts.**"))] | order(display_order asc, name_hi asc) {
          _id,
          name_hi,
          "slug": coalesce(slug_en.current, ""),
          kind,
          display_order,
          "parent_name": parent_id->name_hi,
          "parent_slug": parent_id->slug_en.current
        },
        "authors": *[_type == "author" && !(_id in path("drafts.**"))] | order(name_hi asc) {
          _id,
          name_hi,
          name_en,
          "slug": slug.current
        }
      }`);

      const terms = (raw?.terms ?? []).map((t) => {
        const slug = t.slug || "";
        const baseLabel = formatTaxonomyLabel(t.name_hi, slug);
        const label = t.parent_name ? `${t.name_hi} (${t.parent_name})` : baseLabel;
        return {
          _id: t._id,
          name_hi: t.name_hi,
          slug,
          kind: t.kind,
          display_order: t.display_order,
          label,
        };
      });

      const catalog: TaxonomyCatalog = {
        categories: terms.filter((t) => t.kind === "category"),
        regions: terms.filter((t) => t.kind === "region"),
        authors: raw?.authors ?? [],
      };
      cachedCatalog = catalog;
      cachedAtMs = Date.now();
      return catalog;
    } catch (err) {
      return {
        categories: [],
        regions: [],
        authors: [],
        error: err instanceof Error ? err.message : "Could not load options",
      };
    } finally {
      inflightRead = null;
    }
  })();

  return inflightRead;
}
