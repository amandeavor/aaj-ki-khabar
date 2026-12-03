import { Search } from "lucide-react";
import type { Metadata } from "next";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { getAllCategories, searchArticles } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "खोजें (Search) — हिंदी और हिंग्लिश समाचार खोज",
  description:
    "आज की खबर पर देवनागरी हिंदी या हिंग्लिश शब्दों से ताज़ा खबरें और विश्लेषण खोजें।",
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
    Promise.resolve(getAllCategories()),
  ]);

  return (
    <main className="space-y-6">
      <header className="space-y-3 rounded-2xl border border-rule bg-panel p-4 md:p-6">
        <h1 className="section-title">
          समाचार खोजें
        </h1>
        <p className="text-sm text-muted">
          हिंदी या हिंग्लिश में खोजें। उदाहरण के लिए, दिल्ली या delhi लिखें।
        </p>

        <form
          action="/search"
          method="get"
          className="grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <input
            type="search"
            name="q"
            defaultValue={searchRes.normalizedQuery}
            placeholder="खबर का शीर्षक, शहर या विषय लिखें…"
            aria-label="खोज शब्द"
            autoComplete="off"
            className="min-h-11 min-w-0 rounded-lg border border-rule-strong bg-canvas px-3.5 text-base text-ink placeholder:text-muted sm:col-span-7"
          />

          <select
            name="category"
            defaultValue={category}
            aria-label="श्रेणी फ़िल्टर"
            className="min-h-11 min-w-0 rounded-lg border border-rule-strong bg-canvas px-3 text-sm font-semibold text-ink sm:col-span-3"
          >
            <option value="">सभी श्रेणियां</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug_en}>
                {cat.name_hi}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-charcoal px-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-ink dark:bg-accent dark:text-canvas dark:hover:bg-accent-dark sm:col-span-2"
          >
            <Search className="size-4" aria-hidden="true" />
            खोजें
          </button>
        </form>

        {searchRes.legacyFontError ? (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-accent/25 bg-accent-wash p-3.5 text-sm font-semibold text-accent"
          >
            {searchRes.legacyFontError}
          </div>
        ) : null}
      </header>

      <section aria-label="खोज परिणाम" className="space-y-4">
        <h2 className="text-base font-bold text-ink tabular-nums">
          {searchRes.normalizedQuery
            ? `"${searchRes.normalizedQuery}" के लिए ${searchRes.items.length} परिणाम`
            : `नवीनतम समाचार (${searchRes.items.length})`}
        </h2>

        {searchRes.items.length === 0 ? (
          <div className="rounded-2xl border border-rule bg-surface p-8 text-center text-muted">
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
