"use client";

import { ArrowRight, Radio } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { BreakingTicker as BreakingTickerType } from "@/types/cms";

interface BreakingTickerProps {
  ticker: BreakingTickerType | null;
  nowMs?: number;
}

function isTickerCurrentlyActive(
  ticker: BreakingTickerType | null,
  referenceMs: number
): boolean {
  if (!ticker || !ticker.is_breaking) return false;
  if (ticker.status && ticker.status !== "active") return false;
  if (!ticker.expires_at) return true;
  const expiresAtMs = new Date(ticker.expires_at).getTime();
  return !Number.isNaN(expiresAtMs) && expiresAtMs > referenceMs;
}

/**
 * Breaking news dispatch bar with automatic client-side expiry
 * and live sync so open tabs and cached pages clear promptly at expiry or end.
 */
export function BreakingTicker({
  ticker: initialTicker,
  nowMs: initialNowMs = 0,
}: BreakingTickerProps) {
  const [liveState, setLiveState] = useState<{
    ticker: BreakingTickerType | null;
    nowMs: number;
  } | null>(null);

  const activeTicker = liveState ? liveState.ticker : initialTicker;
  const referenceMs = liveState ? liveState.nowMs : initialNowMs;

  // Automatically hide the bar the instant expires_at passes in open tabs
  useEffect(() => {
    if (!activeTicker || !activeTicker.is_breaking || !activeTicker.expires_at) {
      return;
    }
    const expiresAtMs = new Date(activeTicker.expires_at).getTime();
    if (Number.isNaN(expiresAtMs)) return;

    const remainingMs = Math.max(0, expiresAtMs - Date.now());
    const delay = Math.min(remainingMs, 2_000_000_000);
    const timer = window.setTimeout(() => {
      setLiveState({ ticker: activeTicker, nowMs: Date.now() });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeTicker]);

  // Lightweight background sync on tab focus or every 15s
  useEffect(() => {
    let cancelled = false;

    async function syncTicker() {
      try {
        const res = await fetch("/api/breaking", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { ticker?: BreakingTickerType | null };
        if (cancelled) return;
        setLiveState({ ticker: data.ticker ?? null, nowMs: Date.now() });
      } catch {
        // Ignore transient network errors
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncTicker();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncTicker();
      }
    }, 15_000);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, []);

  if (!activeTicker || !isTickerCurrentlyActive(activeTicker, referenceMs)) {
    return null;
  }

  const headline =
    activeTicker.text_hi.replace(/^ब्रेकिंग न्यूज़\s*:\s*/u, "") ||
    activeTicker.text_hi;

  return (
    <div className="site-shell pt-4 md:pt-5">
      <div
        role="region"
        aria-label="ब्रेकिंग न्यूज़"
        className="flex min-h-[48px] items-center gap-3 rounded-xl border border-accent/30 bg-surface px-3 py-2 shadow-[0_1px_3px_rgba(18,18,18,0.03)] dark:shadow-none sm:px-4"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[13px] font-bold tracking-wide text-on-accent">
          <Radio className="size-3.5 shrink-0" aria-hidden="true" />
          <span>ब्रेकिंग</span>
        </span>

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
          <p className="min-w-0 text-[14px] font-semibold leading-snug text-ink sm:text-[15px]">
            {headline}
          </p>
        )}
      </div>
    </div>
  );
}
