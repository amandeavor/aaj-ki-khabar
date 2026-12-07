import { ArrowRight, Radio } from "lucide-react";
import Link from "next/link";
import type { BreakingTicker as BreakingTickerType } from "@/types/cms";

interface BreakingTickerProps {
  ticker: BreakingTickerType | null;
  nowMs?: number;
}

/**
 * Clean breaking news dispatch bar (collapses completely when inactive).
 */
export function BreakingTicker({ ticker, nowMs }: BreakingTickerProps) {
  if (!ticker || !ticker.is_breaking) {
    return null;
  }

  const expiresAtMs = ticker.expires_at ? new Date(ticker.expires_at).getTime() : null;
  if (
    expiresAtMs !== null &&
    (Number.isNaN(expiresAtMs) || (typeof nowMs === "number" && expiresAtMs <= nowMs))
  ) {
    return null;
  }

  const headline =
    ticker.text_hi.replace(/^ब्रेकिंग न्यूज़\s*:\s*/u, "") || ticker.text_hi;

  return (
    <div className="site-shell pt-4 md:pt-5">
      <div
        role="region"
        aria-label="ब्रेकिंग न्यूज़"
        className="flex items-center gap-3 rounded-xl border border-accent/30 bg-surface px-3 py-2 shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none sm:px-4"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[13px] font-bold tracking-wide text-on-accent">
          <Radio className="size-3.5 shrink-0" aria-hidden="true" />
          <span>ब्रेकिंग</span>
        </span>

        {ticker.linked_article_url ? (
          <Link
            href={ticker.linked_article_url}
            className="group flex min-h-8 min-w-0 flex-1 items-center justify-between gap-3 text-[14px] font-semibold leading-snug text-ink transition-colors hover:text-accent sm:text-[15px]"
          >
            <span className="line-clamp-2 sm:line-clamp-1">{headline}</span>
            <ArrowRight
              className="size-4 shrink-0 text-accent transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <p className="min-w-0 text-[14px] font-semibold leading-snug text-ink sm:text-[15px]">
            {headline}
          </p>
        )}
      </div>
    </div>
  );
}
