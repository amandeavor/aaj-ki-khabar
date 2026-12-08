import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CompactListCard, StandardGridCard } from "@/components/ui/ArticleCard";
import type { PaginatedArticlesResult } from "@/types/cms";

interface PaginatedArchiveViewProps {
  title: string;
  description?: string;
  basePath: string;
  results: PaginatedArticlesResult;
  breadcrumbLabel: string;
  layoutStyle?: "grid" | "list";
  showDescription?: boolean;
}

export function PaginatedArchiveView({
  title,
  description,
  basePath,
  results,
  breadcrumbLabel,
  layoutStyle = "grid",
  showDescription = true,
}: PaginatedArchiveViewProps) {
  const { items, page, totalPages, total } = results;
  const isList = stegaClean(layoutStyle) === "list";

  return (
    <main className="space-y-7">
      <nav aria-label="ब्रेडक्रंब" className="meta-mono text-[11px] text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-accent-dark hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{breadcrumbLabel}</li>
        </ol>
      </nav>

      <header className="space-y-3 border-t border-b border-rule-strong py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="meta-mono text-accent-dark" lang="en">
            [ ARCHIVE INDEX ]
          </span>
          <p className="meta-mono text-[11px] text-muted tabular-nums">
            TOTAL: {total} · PAGE {page} / {totalPages}
          </p>
        </div>

        <h1 className="hindi-matra-safe text-3xl font-extrabold leading-[1.2] tracking-[-0.02em] text-ink md:text-5xl">
          {title}
          <span className="text-accent" aria-hidden="true">.</span>
        </h1>

        {showDescription && description ? (
          <p className="max-w-3xl text-sm leading-[1.75] text-muted md:text-base">
            {description}
          </p>
        ) : null}
      </header>

      {items.length === 0 ? (
        <div className="border border-rule bg-surface p-8 text-center text-sm text-muted">
          इस अनुभाग में अभी कोई प्रकाशित समाचार उपलब्ध नहीं है।
        </div>
      ) : isList ? (
        <section
          aria-label="समाचार सूची"
          className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-surface"
        >
          {items.map((article, idx) => (
            <CompactListCard key={article.id} article={article} index={idx} />
          ))}
        </section>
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

      {totalPages > 1 ? (
        <nav
          aria-label="पृष्ठ नेविगेशन"
          className="flex flex-wrap items-center justify-center gap-2 border-t border-rule pt-6"
        >
          {page > 1 ? (
            <a
              href={page - 1 === 1 ? basePath : `${basePath}?page=${page - 1}`}
              rel="prev"
              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-surface px-4 py-2 meta-mono text-[11px] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>पिछला पृष्ठ</span>
            </a>
          ) : null}

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <a
              key={p}
              href={p === 1 ? basePath : `${basePath}?page=${p}`}
              aria-current={p === page ? "page" : undefined}
              className={`rounded-lg border px-3.5 py-2 meta-mono text-[11px] tabular-nums transition-colors ${
                p === page
                  ? "border-accent bg-accent text-on-accent"
                  : "border-rule bg-surface text-ink hover:border-accent/55"
              }`}
            >
              {String(p).padStart(2, "0")}
            </a>
          ))}

          {page < totalPages ? (
            <a
              href={`${basePath}?page=${page + 1}`}
              rel="next"
              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-surface px-4 py-2 meta-mono text-[11px] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <span>अगला पृष्ठ</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </nav>
      ) : null}
    </main>
  );
}
