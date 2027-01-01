"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { BreakingTicker as BreakingTickerType } from "@/types/cms";

interface BreakingTickerProps {
  tickers?: BreakingTickerType[];
  ticker?: BreakingTickerType | null;
  nowMs?: number;
}

function isTickerCurrentlyActive(
  ticker: BreakingTickerType | null | undefined,
  referenceMs: number
): boolean {
  if (!ticker || !ticker.is_breaking) return false;
  if (ticker.status && ticker.status !== "active") return false;
  if (!ticker.expires_at) return true;
  const expiresAtMs = new Date(ticker.expires_at).getTime();
  return !Number.isNaN(expiresAtMs) && expiresAtMs > referenceMs;
}

/**
 * Breaking news dispatch bar supporting multiple active breaking items,
 * automatic rotation every 4.5s, client-side expiry, and live background sync.
 */
export function BreakingTicker({
  tickers: initialTickers,
  ticker: initialTicker,
  nowMs: initialNowMs = 0,
}: BreakingTickerProps) {
  const fallbackList = useMemo(
    () =>
      initialTickers && initialTickers.length > 0
        ? initialTickers
        : initialTicker
          ? [initialTicker]
          : [],
    [initialTickers, initialTicker]
  );

  const [liveState, setLiveState] = useState<{
    tickers: BreakingTickerType[];
    nowMs: number;
  } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const rawTickers = liveState ? liveState.tickers : fallbackList;
  const referenceMs = liveState ? liveState.nowMs : initialNowMs;

  const activeTickers = useMemo(
    () => rawTickers.filter((t) => isTickerCurrentlyActive(t, referenceMs)),
    [rawTickers, referenceMs]
  );

  // Rotate through multiple breaking items every 4.5 seconds
  useEffect(() => {
    if (activeTickers.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeTickers.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeTickers.length]);

  // Lightweight background sync on tab focus (throttled) or every 90s
  useEffect(() => {
    let cancelled = false;
    let lastSyncMs = 0;
    const MIN_SYNC_GAP_MS = 30_000;

    async function syncTicker(force = false) {
      const now = Date.now();
      if (!force && now - lastSyncMs < MIN_SYNC_GAP_MS) return;
      lastSyncMs = now;
      try {
        const res = await fetch("/api/breaking");
        if (!res.ok) return;
        const data = (await res.json()) as {
          tickers?: BreakingTickerType[];
          ticker?: BreakingTickerType | null;
        };
        if (cancelled) return;
        const nextList = Array.isArray(data.tickers)
          ? data.tickers
          : data.ticker
            ? [data.ticker]
            : [];
        setLiveState({ tickers: nextList, nowMs: Date.now() });
      } catch {
        // Ignore transient network errors
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncTicker(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncTicker(true);
      }
    }, 90_000);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, []);

  if (activeTickers.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % activeTickers.length;
  const activeTicker = activeTickers[safeIndex];
  const headline =
    activeTicker.text_hi.replace(/^ब्रेकिंग न्यूज़\s*:\s*/u, "") ||
    activeTicker.text_hi;

  return (
    <div className="site-shell pt-4 md:pt-5">
      <div
        role="region"
        aria-label="ब्रेकिंग न्यूज़"
        className="flex min-h-[48px] items-center gap-3 rounded-xl border border-accent/30 border-l-4 border-l-accent bg-surface px-3 py-2 shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none sm:px-4"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[13px] font-bold tracking-wide text-on-accent">
          <span className="size-1.5 rounded-full bg-on-accent motion-safe:animate-pulse" aria-hidden="true" />
          <Radio className="size-3.5 shrink-0" aria-hidden="true" />
          <span>ब्रेकिंग</span>
        </span>{" "}

        {activeTicker.linked_article_url ? (
          <Link
            href={activeTicker.linked_article_url}
            className="group flex min-h-8 min-w-0 flex-1 items-center justify-between gap-3 text-[14px] font-semibold leading-snug text-ink transition-colors hover:text-accent sm:text-[15px]"
          >
            <span className="line-clamp-2 sm:line-clamp-1">{headline}</span>
            <ArrowRight
              className="size-4 shrink-0 text-accent transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <p className="min-w-0 flex-1 text-[14px] font-semibold leading-snug text-ink sm:text-[15px]">
            {headline}
          </p>
        )}

        {activeTickers.length > 1 ? (
          <div className="flex shrink-0 items-center gap-1 border-l border-rule pl-2">
            <button
              type="button"
              aria-label="पिछली ब्रेकिंग खबर"
              onClick={() =>
                setActiveIndex(
                  (safeIndex - 1 + activeTickers.length) % activeTickers.length
                )
              }
              className="grid size-8 cursor-pointer place-items-center rounded-md text-muted transition-[colors,transform] duration-150 ease-[var(--ease-out)] hover:bg-panel hover:text-ink active:scale-[0.92]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="meta-mono text-xs text-muted tabular-nums">
              {safeIndex + 1}/{activeTickers.length}
            </span>
            <button
              type="button"
              aria-label="अगली ब्रेकिंग खबर"
              onClick={() =>
                setActiveIndex((safeIndex + 1) % activeTickers.length)
              }
              className="grid size-8 cursor-pointer place-items-center rounded-md text-muted transition-[colors,transform] duration-150 ease-[var(--ease-out)] hover:bg-panel hover:text-ink active:scale-[0.92]"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
