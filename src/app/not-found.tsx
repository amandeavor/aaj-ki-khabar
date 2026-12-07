import Link from "next/link";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <main className="mx-auto max-w-3xl py-12">
        <div className="space-y-6 border border-rule-strong bg-surface p-6 sm:p-10">
          <div className="flex items-center justify-between border-b border-rule pb-3 meta-mono text-[11px] text-muted">
            <span>HTTP 404 · PAGE NOT FOUND</span>
            <span className="text-accent-dark">[ ERROR ]</span>
          </div>

          <p
            aria-hidden="true"
            className="display-latin text-[clamp(5.5rem,18vw,10rem)] font-extrabold text-ink select-none"
          >
            404<span className="text-accent">.</span>
          </p>

          <h1 className="hindi-matra-safe text-2xl font-extrabold leading-[1.3] text-ink md:text-3xl">
            क्षमा करें, यह पृष्ठ उपलब्ध नहीं है
          </h1>

          <p className="max-w-xl text-sm leading-[1.8] text-muted md:text-base">
            आप जिस समाचार या अनुभाग को खोज रहे हैं वह हटाया जा चुका है या उसका पता बदल गया है।
          </p>

          <div className="flex flex-wrap gap-3 border-t border-rule pt-5">
            <Link
              href="/"
              className="border border-rule-strong bg-ink px-5 py-2.5 meta-mono text-xs font-bold text-surface transition-colors hover:border-accent hover:bg-accent hover:text-[#FAF8F3] dark:bg-surface dark:text-ink dark:hover:bg-accent dark:hover:text-[#FAF8F3]"
            >
              होमपेज पर जाएं ↗
            </Link>
            <Link
              href="/search"
              className="border border-rule-strong bg-panel px-5 py-2.5 meta-mono text-xs font-semibold text-ink transition-colors hover:bg-surface"
            >
              [ समाचार खोजें ]
            </Link>
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
