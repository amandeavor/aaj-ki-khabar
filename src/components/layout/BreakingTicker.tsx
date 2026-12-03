import { ArrowUpRight, Zap } from "lucide-react";
import Link from "next/link";
import type { BreakingTicker as BreakingTickerType } from "@/types/cms";

interface BreakingTickerProps {
  ticker: BreakingTickerType | null;
  nowMs?: number;
}

/**
 * Conditional breaking news alert strip.
 * Auto-hides completely if is_breaking is false or expires_at <= nowMs.
 */
export function BreakingTicker({ ticker, nowMs }: BreakingTickerProps) {
  if (!ticker || !ticker.is_breaking) {
    return null;
  }

  const expiresAtMs = new Date(ticker.expires_at).getTime();
  if (
    Number.isNaN(expiresAtMs) ||
    (typeof nowMs === "number" && expiresAtMs <= nowMs)
  ) {
    return null;
  }

  const headline = ticker.text_hi.replace(/^ब्रेकिंग न्यूज़\s*:\s*/u, "") || ticker.text_hi;

  return (
    <div className="site-shell pt-3 md:pt-4">
      <div
        role="region"
        aria-label="ब्रेकिंग न्यूज़"
        className="flex items-stretch overflow-hidden rounded-xl border border-accent/25 bg-accent-wash/85 text-xs text-ink shadow-[0_1px_2px_rgba(39,37,31,0.04)] sm:text-sm"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 bg-accent px-3 py-2 text-xs font-bold tracking-wide text-white dark:bg-[#B83B22] sm:px-4">
          <Zap className="size-3.5" aria-hidden="true" />
          <span>ब्रेकिंग</span>
        </span>

        {ticker.linked_article_url ? (
          <Link
            href={ticker.linked_article_url}
            className="group flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2 font-semibold leading-relaxed transition-colors duration-150 hover:text-accent focus-visible:-outline-offset-3 sm:px-4"
          >
            <span className="line-clamp-2 sm:line-clamp-1">{headline}</span>
            <ArrowUpRight className="size-4 shrink-0 text-accent transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        ) : (
          <p className="min-w-0 px-3 py-2 font-semibold leading-relaxed sm:px-4">
            {headline}
          </p>
        )}
      </div>
    </div>
  );
}
