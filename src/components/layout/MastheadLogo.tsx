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
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-md sm:gap-3"
    >
      <span
        aria-hidden="true"
        className={`relative grid size-10 place-items-center rounded-[10px] pt-1 text-[1.6rem] font-bold leading-none transition-colors duration-150 md:size-12 md:text-[2rem] ${
          isDark
            ? "bg-surface text-ink group-hover:bg-panel dark:bg-ink dark:text-canvas dark:group-hover:bg-panel dark:group-hover:text-ink"
            : "bg-charcoal text-white group-hover:bg-accent dark:border dark:border-rule-strong dark:bg-panel dark:text-ink dark:group-hover:border-accent dark:group-hover:text-accent"
        }`}
      >
        आ
        <span
          className={`absolute -top-1 -right-1 size-2.5 rounded-full border-2 ${
            isDark ? "border-charcoal bg-accent-light" : "border-surface bg-accent"
          }`}
        />
      </span>
      <span className="flex flex-col items-start gap-1 whitespace-nowrap">
        <span
          className={`font-editorial text-[24px] leading-[1.08] transition-colors duration-150 md:text-[34px] ${
            isDark ? "text-white" : "text-ink group-hover:text-accent"
          }`}
        >
          आज की खबर
        </span>
        <span
          className={`font-brand text-[9px] font-bold leading-none tracking-[0.2em] md:text-[10px] ${
            isDark ? "text-accent-light" : "text-accent"
          }`}
          lang="en"
        >
          AAJ KI KHABAR
        </span>
      </span>
    </Link>
  );
}
