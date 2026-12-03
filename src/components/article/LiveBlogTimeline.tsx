import { PortableText } from "@portabletext/react";
import { formatExactIST, formatRelativeHindi } from "@/lib/hindi";
import type { LiveUpdate } from "@/types/cms";

interface LiveBlogTimelineProps {
  updates: LiveUpdate[];
}

export function LiveBlogTimeline({ updates }: LiveBlogTimelineProps) {
  if (!updates || updates.length === 0) {
    return null;
  }

  const pinnedUpdates = updates.filter((u) => u.is_pinned);
  const chronologicalUpdates = [...updates].sort(
    (a, b) =>
      new Date(b.timestamp_ist).getTime() - new Date(a.timestamp_ist).getTime()
  );

  return (
    <section
      id="live-updates"
      aria-labelledby="live-updates-heading"
      tabIndex={-1}
      className="space-y-5 rounded-2xl border border-accent/20 bg-surface p-4 sm:p-5"
    >
      <div className="flex items-center gap-2.5 border-b border-rule pb-3">
        <span className="size-2 shrink-0 rounded-full bg-accent ring-4 ring-accent-wash" aria-hidden="true" />
        <h2 id="live-updates-heading" className="text-xl font-bold text-ink">पल-पल के लाइव अपडेट</h2>
      </div>

      {/* Pinned Key Events */}
      {pinnedUpdates.length > 0 ? (
        <div className="space-y-2 rounded-xl bg-accent-wash p-4">
          <h3 className="text-sm font-bold text-accent">
            मुख्य घटनाक्रम
          </h3>
          <ul className="space-y-1.5 text-sm">
            {pinnedUpdates.map((item) => (
              <li key={`pin-${item.id}`} className="flex gap-2">
                <span className="shrink-0 font-bold text-accent">•</span>
                <span>
                  <strong className="text-ink">{item.headline_hi}</strong>{" "}
                  <span className="text-xs text-muted">
                    ({formatRelativeHindi(item.timestamp_ist)})
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Vertical Crimson Timeline Rail */}
      <ol className="relative space-y-5 border-l-2 border-accent/40 pl-5 ml-1.5">
        {chronologicalUpdates.map((item, idx) => (
          <li
            key={item.id}
            className="relative rounded-xl border border-rule bg-panel p-4 space-y-2"
          >
            {/* Glowing Live Indicator Dot */}
            <span
              aria-hidden="true"
              className={`absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-surface ${
                idx === 0
                  ? "bg-accent ring-4 ring-accent-wash"
                  : "bg-accent"
              }`}
            />

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <time
                dateTime={item.timestamp_ist}
                className="rounded-md border border-rule bg-surface px-2.5 py-0.5 font-semibold text-ink"
              >
                {formatExactIST(item.timestamp_ist)}
              </time>
              <span className="text-muted">
                ({formatRelativeHindi(item.timestamp_ist)})
              </span>
              {item.is_pinned ? (
                <span className="rounded-full bg-accent-wash px-2 py-0.5 text-[11px] font-bold text-accent">
                  मुख्य अपडेट
                </span>
              ) : null}
            </div>
            <h3 className="text-base md:text-lg font-bold leading-[1.35] text-ink">
              {item.headline_hi}
            </h3>
            <div className="text-sm md:text-base leading-[1.8] text-muted">
              <PortableText
                value={
                  item.body as unknown as Parameters<typeof PortableText>[0]["value"]
                }
                onMissingComponent={false}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
