import { SITE_CONFIG } from "@/config/site";

type AdSlotVariant = "leaderboard" | "inline" | "sidebar";

const VARIANT_MIN_HEIGHT: Record<AdSlotVariant, string> = {
  leaderboard: "min-h-[100px] sm:min-h-[110px]",
  inline: "min-h-[120px]",
  sidebar: "min-h-[260px]",
};

interface AdSlotProps {
  variant?: AdSlotVariant;
  slotId?: string;
  className?: string;
}

/**
 * CLS-locked ad container: reserves exact minimum vertical space
 * so asynchronous ad scripts never cause Cumulative Layout Shift.
 */
export function AdSlot({
  variant = "inline",
  slotId,
  className = "",
}: AdSlotProps) {
  const pubId = SITE_CONFIG.monetization.adsensePublisherId;
  if (!pubId) return null;

  return (
    <aside
      aria-label="विज्ञापन"
      className={`flex flex-col items-center justify-center overflow-hidden rounded-xl border border-rule bg-panel/50 p-3 text-center ${VARIANT_MIN_HEIGHT[variant]} ${className}`}
    >
      <span className="meta-mono text-[9px] text-muted" lang="en">
        ADVERTISEMENT
      </span>
      {slotId ? (
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={pubId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : null}
    </aside>
  );
}
