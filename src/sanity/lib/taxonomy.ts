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

/**
 * Pure read-only taxonomy loader for Studio dropdowns.
 * Never mutates or seeds the dataset during form or dashboard load.
 */
export async function fetchTaxonomyCatalog(
  client: SanityClient,
  options?: { force?: boolean }
): Promise<TaxonomyCatalog> {
  if (!options?.force && cachedCatalog) {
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

      const catalog: TaxonomyCatalog = {
        categories: terms.filter((t) => t.kind === "category"),
        regions: terms.filter((t) => t.kind === "region"),
        authors: raw?.authors ?? [],
      };
      cachedCatalog = catalog;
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
