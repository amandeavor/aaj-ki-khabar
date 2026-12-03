import Link from "next/link";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <main className="mx-auto max-w-2xl py-12">
        <div className="rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-8 text-center space-y-4 shadow-xs">
          <p className="font-brand text-xs font-bold uppercase tracking-widest text-accent">
            HTTP 404 • NOT FOUND
          </p>
          <h1 className="text-2xl md:text-3xl font-bold leading-[1.35] text-ink">
            क्षमा करें, यह पृष्ठ उपलब्ध नहीं है
          </h1>
          <p className="text-sm md:text-base leading-[1.8] text-muted">
            आप जिस समाचार या अनुभाग को खोज रहे हैं वह हटाया जा चुका है या उसका पता बदल गया है।
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-xl bg-charcoal px-5 py-2.5 text-sm font-bold text-white hover:bg-accent dark:bg-accent dark:text-canvas dark:hover:bg-accent-dark"
            >
              होमपेज पर जाएं
            </Link>
            <Link
              href="/search"
              className="rounded-xl border border-rule-strong bg-panel px-5 py-2.5 text-sm font-semibold text-ink hover:bg-panel"
            >
              समाचार खोजें
            </Link>
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
