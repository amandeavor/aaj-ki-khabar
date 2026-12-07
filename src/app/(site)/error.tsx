"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Portal Error Boundary]", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-2xl py-12">
      <div className="space-y-5 rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-6 sm:p-9">
        <p className="meta-mono text-[11px] font-bold text-accent-dark">
          500 · SYSTEM FALLBACK
        </p>
        <h1 className="hindi-matra-safe text-2xl font-extrabold leading-[1.3] text-ink">
          तकनीकी कारण से पृष्ठ लोड नहीं हो सका
        </h1>
        <p className="text-sm leading-[1.8] text-muted">
          कृपया पुनः प्रयास करें या मुख्य समाचार पृष्ठ पर वापस लौटें।
        </p>
        <div className="flex flex-wrap gap-3 border-t border-rule pt-4">
          <button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer rounded-lg border border-accent bg-accent px-5 py-2.5 meta-mono text-xs font-bold text-on-accent transition-colors hover:opacity-90"
          >
            पुनः प्रयास करें ↻
          </button>
          <Link
            href="/"
            className="rounded-lg border border-rule bg-panel px-5 py-2.5 meta-mono text-xs font-semibold text-ink hover:border-accent hover:bg-accent hover:text-on-accent"
          >
            होमपेज पर जाएं ↗
          </Link>
        </div>
      </div>
    </main>
  );
}
