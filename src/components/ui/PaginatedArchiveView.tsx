import Link from "next/link";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import type { PaginatedArticlesResult } from "@/types/cms";

interface PaginatedArchiveViewProps {
  title: string;
  description?: string;
  basePath: string;
  results: PaginatedArticlesResult;
  breadcrumbLabel: string;
}

export function PaginatedArchiveView({
  title,
  description,
  basePath,
  results,
  breadcrumbLabel,
}: PaginatedArchiveViewProps) {
  const { items, page, totalPages, total } = results;

  return (
    <main className="space-y-6">
      <nav aria-label="ब्रेडक्रंब" className="text-xs text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="font-semibold hover:text-accent hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-ink">{breadcrumbLabel}</li>
        </ol>
      </nav>

      <header className="space-y-2 border-b border-rule pb-4 md:pb-5">
        <h1 className="text-3xl font-bold leading-[1.35] text-ink md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="text-sm md:text-base leading-[1.75] text-muted">
            {description}
          </p>
        ) : null}
        <p className="text-xs font-semibold text-muted tabular-nums">
          कुल समाचार: {total} • पृष्ठ {page} / {totalPages}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-rule bg-surface p-8 text-center text-muted">
          इस अनुभाग में अभी कोई प्रकाशित समाचार उपलब्ध नहीं है।
        </div>
      ) : (
        <section
          aria-label="समाचार सूची"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((article) => (
            <StandardGridCard key={article.id} article={article} />
          ))}
        </section>
      )}

      {/* Crawlable server-rendered pagination using real <a href> links */}
      {totalPages > 1 ? (
        <nav
          aria-label="पृष्ठ नेविगेशन"
          className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-rule bg-surface p-3.5"
        >
          {page > 1 ? (
            <a
              href={page - 1 === 1 ? basePath : `${basePath}?page=${page - 1}`}
              rel="prev"
              className="rounded-lg border border-rule-strong bg-panel px-3.5 py-1.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              ← पिछला पृष्ठ
            </a>
          ) : null}

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <a
              key={p}
              href={p === 1 ? basePath : `${basePath}?page=${p}`}
              aria-current={p === page ? "page" : undefined}
              className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold tabular-nums ${
                p === page
                  ? "border-charcoal bg-charcoal text-white dark:border-accent dark:bg-accent dark:text-canvas"
                  : "border-rule bg-panel text-ink hover:border-accent hover:text-accent"
              }`}
            >
              {p}
            </a>
          ))}

          {page < totalPages ? (
            <a
              href={`${basePath}?page=${page + 1}`}
              rel="next"
              className="rounded-lg border border-rule-strong bg-panel px-3.5 py-1.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              अगला पृष्ठ →
            </a>
          ) : null}
        </nav>
      ) : null}
    </main>
  );
}
