import Link from "next/link";

interface MastheadLogoProps {
  variant?: "light" | "dark";
}

export function MastheadLogo({ variant = "light" }: MastheadLogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href="/"
      translate="no"
      aria-label="आज की खबर, होम"
      className="inline-flex shrink-0 items-center gap-2.5 rounded-md sm:gap-3"
    >
      <span
        aria-hidden="true"
        className={`grid size-10 place-items-center rounded-[10px] pt-1 text-[1.65rem] font-bold leading-none md:size-13 md:text-[2.15rem] ${isDark ? "bg-surface text-ink" : "bg-charcoal text-white"}`}
      >
        आ
      </span>
      <span className="flex flex-col items-start gap-1 whitespace-nowrap">
        <span
          className={`text-[23px] font-bold leading-[1.06] md:text-[34px] ${isDark ? "text-white" : "text-ink"}`}
        >
          आज की खबर
        </span>
        <span
          className={`font-brand text-[9px] font-bold leading-none tracking-[0.18em] md:text-[10px] ${isDark ? "text-accent-light" : "text-accent"}`}
          lang="en"
        >
          AAJ KI KHABAR
        </span>
      </span>
    </Link>
  );
}
