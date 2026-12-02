import type { AdSlot } from "@/types/cms";

interface AdSlotContainerProps {
  slot?: AdSlot;
  slotKey: string;
  variant: "leaderboard" | "rectangle";
  className?: string;
  hideEmpty?: boolean;
}

/**
 * CLS-safe ad container that reserves explicit static min-height before
 * any asynchronous programmatic ad script loads.
 * Quiet editorial styling with a muted 11px विज्ञापन label.
 */
export function AdSlotContainer({
  slot,
  slotKey,
  variant,
  className = "",
  hideEmpty = false,
}: AdSlotContainerProps) {
  if ((slot && !slot.is_active) || (hideEmpty && !slot?.ad_code?.trim())) {
    return null;
  }

  const heightClasses =
    variant === "leaderboard"
      ? "min-h-[100px] md:min-h-[90px] w-full max-w-[970px]"
      : "min-h-[250px] w-full max-w-[336px] md:max-w-[728px]";

  return (
    <aside
      aria-label={`विज्ञापन स्थान ${slotKey}`}
      data-ad-slot={slotKey}
      className={`mx-auto flex flex-col items-center justify-center rounded-lg border border-rule bg-surface px-3 text-center ${heightClasses} ${className}`}
    >
      <span className="text-[11px] font-medium text-muted">विज्ञापन</span>

      {slot?.ad_code ? (
        <div
          className="w-full"
          dangerouslySetInnerHTML={{ __html: slot.ad_code }}
        />
      ) : null}
    </aside>
  );
}
