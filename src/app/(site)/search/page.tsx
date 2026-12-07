import type { Metadata } from "next";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { getAllCategories, searchArticles } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "खोजें (Search) — हिंदी और हिंग्लिश समाचार खोज",
  description:
    "ताज़ा समाचार पर देवनागरी हिंदी या हिंग्लिश शब्दों से ताज़ा खबरें और विश्लेषण खोजें।",
  robots: { index: false, follow: true },
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const rawQ = sp.q ?? "";
  const category = sp.category ?? "";

  const [searchRes, categories] = await Promise.all([
    searchArticles(rawQ, category),
    getAllCategories(),
  ]);

  return (
    <main className="space-y-8">
      <header className="space-y-4 border-t border-b border-rule-strong bg-surface p-5 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="meta-mono text-accent-dark" lang="en">
            [ ARCHIVE SEARCH ]
          </span>
          <span className="meta-mono text-[10px] text-muted" lang="en">
            HINDI + HINGLISH INDEX
          </span>
        </div>

        <h1 className="hindi-matra-safe text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
          समाचार खोजें<span className="text-accent" aria-hidden="true">.</span>
        </h1>

        <p className="text-sm text-muted">
          हिंदी या हिंग्लिश में खोजें। उदाहरण के लिए, दिल्ली या delhi लिखें।
        </p>

        <form
          action="/search"
          method="get"
          className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-6">
            <label htmlFor="search-q" className="block meta-mono text-[10px] text-muted">
              KEYWORD / शीर्षक
            </label>
            <input
              id="search-q"
              type="search"
              name="q"
              defaultValue={searchRes.normalizedQuery}
              placeholder="खबर का शीर्षक, शहर या विषय लिखें…"
              autoComplete="off"
              className="mt-1 min-h-11 w-full border-b border-rule-strong bg-transparent text-base text-ink placeholder:text-muted focus:border-b-2 focus:border-accent focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="search-cat" className="block meta-mono text-[10px] text-muted">
              CATEGORY / श्रेणी
            </label>
            <select
              id="search-cat"
              name="category"
              defaultValue={category}
              className="mt-1 min-h-11 w-full border-b border-rule-strong bg-transparent text-sm font-semibold text-ink focus:border-b-2 focus:border-accent focus:outline-none"
            >
              <option value="">सभी श्रेणियां</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug_en}>
                  {cat.name_hi}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-accent bg-accent px-4 meta-mono text-[11px] font-bold text-on-accent transition-colors duration-150 hover:opacity-90 sm:col-span-2"
          >
            खोजें ↗
          </button>
        </form>

        {searchRes.legacyFontError ? (
          <div
            role="alert"
            aria-live="polite"
            className="border border-accent bg-accent-wash p-3.5 text-sm font-semibold text-accent-dark"
          >
            {searchRes.legacyFontError}
          </div>
        ) : null}
      </header>

      <section aria-label="खोज परिणाम" className="space-y-4">
        <div className="border-b border-rule pb-2">
          <h2 className="meta-mono text-xs font-bold text-ink tabular-nums">
            {searchRes.normalizedQuery
              ? `"${searchRes.normalizedQuery}" · ${searchRes.items.length} RESULTS`
              : `LATEST WIRE · ${searchRes.items.length} RESULTS`}
          </h2>
        </div>

        {searchRes.items.length === 0 ? (
          <div className="border border-rule bg-surface p-8 text-center text-sm text-muted">
            कोई मेल खाता समाचार नहीं मिला। कृपया अन्य देवनागरी या Hinglish शब्द आज़माएं।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {searchRes.items.map((article) => (
              <StandardGridCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
