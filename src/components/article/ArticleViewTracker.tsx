"use client";

import { useEffect, useState } from "react";

interface ArticleViewTrackerProps {
  slug: string;
  title: string;
}

function formatCompactViews(count: number): string {
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${val}M`;
  }
  if (count >= 1_000) {
    const val = (count / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${val}k`;
  }
  return count.toLocaleString("en-IN");
}

export function ArticleViewTracker({ slug, title }: ArticleViewTrackerProps) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const storageKey = `ts-viewed:${slug}`;
    const alreadyCounted =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(storageKey) === "1";

    async function syncViews() {
      try {
        if (alreadyCounted) {
          const res = await fetch(
            `/api/views?slug=${encodeURIComponent(slug)}`,
            { cache: "no-store" }
          );
          if (!res.ok) return;
          const data = (await res.json()) as { views?: number };
          if (active && typeof data.views === "number") {
            setViews(data.views);
          }
          return;
        }

        const res = await fetch("/api/views", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, title }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { views?: number };
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(storageKey, "1");
        }
        if (active && typeof data.views === "number") {
          setViews(data.views);
        }
      } catch {
        // Non-critical telemetry; ignore transient failures
      }
    }

    syncViews();
    return () => {
      active = false;
    };
  }, [slug, title]);

  if (views === null) return null;

  return (
    <span className="inline-flex items-center gap-1" title="कुल पाठक संख्या">
      <span className="meta-mono text-[10px]">VIEWS:</span>{" "}
      <span className="font-semibold text-ink">
        {formatCompactViews(views)}
      </span>
    </span>
  );
}
