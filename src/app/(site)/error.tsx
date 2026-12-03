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
      <div className="rounded-2xl border border-accent/25 border-t-4 border-t-accent bg-surface p-8 text-center space-y-4 shadow-xs">
        <p className="font-brand text-xs font-bold uppercase tracking-widest text-accent">
          500 • SYSTEM FALLBACK
        </p>
        <h1 className="text-2xl font-bold leading-[1.35] text-ink">
          तकनीकी कारण से पृष्ठ लोड नहीं हो सका
        </h1>
        <p className="text-sm leading-[1.8] text-muted">
          कृपया पुनः प्रयास करें या मुख्य समाचार पृष्ठ पर वापस लौटें।
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-dark dark:text-canvas"
          >
            पुनः प्रयास करें
          </button>
          <Link
            href="/"
            className="rounded-xl border border-rule-strong bg-panel px-5 py-2.5 text-sm font-semibold text-ink hover:bg-panel"
          >
            होमपेज पर जाएं
          </Link>
        </div>
      </div>
    </main>
  );
}
