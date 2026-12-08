"use client";

import { useVisualEditingEnvironment } from "next-sanity/hooks";

export function PreviewBanner() {
  const environment = useVisualEditingEnvironment();

  // Hide inside Presentation Tool's embedded preview pane
  if (
    environment === "presentation-iframe" ||
    environment === "presentation-window"
  ) {
    return null;
  }

  return (
    <aside
      role="status"
      aria-label="Draft Preview Mode"
      className="sticky top-0 z-50 border-b border-accent bg-ink px-4 py-2 text-xs text-surface"
    >
      <div className="site-shell flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          Preview Mode Active — You are viewing unpublished CMS drafts.
        </p>
        <form action="/api/draft-mode/disable" method="POST">
          <button
            type="submit"
            className="cursor-pointer rounded-md border border-surface/40 bg-accent px-3 py-1 text-xs font-bold text-on-accent transition-opacity hover:opacity-90"
          >
            Exit Preview
          </button>
        </form>
      </div>
    </aside>
  );
}
