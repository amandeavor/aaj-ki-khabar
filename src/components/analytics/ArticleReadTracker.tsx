"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

interface ArticleReadTrackerProps {
  slug: string;
  category: string;
}

/**
 * Emits GA4 scroll-depth milestones (50% and 90% read completion)
 * using a passive RAF-throttled scroll listener without blocking LCP.
 */
export function ArticleReadTracker({ slug, category }: ArticleReadTrackerProps) {
  const sent50Ref = useRef(false);
  const sent90Ref = useRef(false);

  useEffect(() => {
    sent50Ref.current = false;
    sent90Ref.current = false;
    let rafId = 0;

    const checkScroll = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const pct = (window.scrollY / maxScroll) * 100;
      if (pct >= 50 && !sent50Ref.current) {
        sent50Ref.current = true;
        window.gtag?.("event", "article_read_50", {
          article_slug: slug,
          article_category: category,
        });
      }
      if (pct >= 90 && !sent90Ref.current) {
        sent90Ref.current = true;
        window.gtag?.("event", "article_read_90", {
          article_slug: slug,
          article_category: category,
        });
      }
    };

    const onScroll = () => {
      if (!rafId && !sent90Ref.current) {
        rafId = window.requestAnimationFrame(checkScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [category, slug]);

  return null;
}
