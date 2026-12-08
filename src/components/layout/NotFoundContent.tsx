import Link from "next/link";
import { getArticleHref } from "@/components/ui/ArticleCard";
import { getHomepageData } from "@/lib/cms/repository";
import { formatRelativeHindi } from "@/lib/hindi";

export async function NotFoundContent() {
  const homepage = await getHomepageData().catch(() => null);
  const topHeadlines = homepage?.latestWire.slice(0, 4) ?? [];

  return (
    <main className="mx-auto max-w-3xl py-10 space-y-8">
      <div className="space-y-6 border border-rule-strong bg-surface p-6 sm:p-10">
        <div className="flex items-center justify-between border-b border-rule pb-3 meta-mono text-[11px] text-muted">
          <span>HTTP 404 · PAGE NOT FOUND</span>
          <span className="text-accent-dark">[ ERROR ]</span>
        </div>

        <p
          aria-hidden="true"
          className="display-latin text-[clamp(5.5rem,18vw,10rem)] font-extrabold text-ink select-none"
        >
          404<span className="text-accent">.</span>
        </p>

        <h1 className="hindi-matra-safe text-2xl font-extrabold leading-[1.3] text-ink md:text-3xl">
          क्षमा करें, यह पृष्ठ उपलब्ध नहीं है
        </h1>

        <p className="max-w-xl text-sm leading-[1.8] text-muted md:text-base">
          आप जिस समाचार या अनुभाग को खोज रहे हैं वह हटाया जा चुका है या उसका पता बदल गया है। नीचे खोजें या ताज़ा ख़बरें पढ़ें।
        </p>

        <form
          action="/search"
          method="get"
          role="search"
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="search"
            name="q"
            placeholder="ख़बरें खोजें (हिंदी या Hinglish)…"
            aria-label="समाचार खोजें"
            className="min-h-11 flex-1 rounded-lg border border-rule-strong bg-canvas px-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-11 cursor-pointer rounded-lg border border-accent bg-accent px-5 meta-mono text-xs font-bold text-on-accent transition-opacity hover:opacity-90"
          >
            खोजें ↗
          </button>
        </form>

        <div className="flex flex-wrap gap-3 border-t border-rule pt-5">
          <Link
            href="/"
            className="border border-rule-strong bg-ink px-5 py-2.5 meta-mono text-xs font-bold text-surface transition-colors hover:border-accent hover:bg-accent hover:text-[#FAF8F3] dark:bg-surface dark:text-ink dark:hover:bg-accent dark:hover:text-[#FAF8F3]"
          >
            होमपेज पर जाएं ↗
          </Link>
          <Link
            href="/search"
            className="border border-rule-strong bg-panel px-5 py-2.5 meta-mono text-xs font-semibold text-ink transition-colors hover:bg-surface"
          >
            [ सभी समाचार खोजें ]
          </Link>
        </div>
      </div>

      {topHeadlines.length > 0 ? (
        <section
          aria-label="ताज़ा प्रमुख ख़बरें"
          className="rounded-xl border border-rule bg-surface p-6 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-ink">ताज़ा प्रमुख ख़बरें</h2>
          <ul className="divide-y divide-rule">
            {topHeadlines.map((art) => (
              <li key={art.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  href={getArticleHref(art)}
                  className="group flex flex-col gap-1"
                >
                  <span className="text-xs font-semibold text-accent-dark">
                    {art.category.name_hi} · {formatRelativeHindi(art.published_at)}
                  </span>
                  <span className="text-base font-bold text-ink group-hover:text-accent-dark">
                    {art.title_hi}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
