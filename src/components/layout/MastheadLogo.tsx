import Image from "next/image";
import Link from "next/link";

interface MastheadLogoProps {
  variant?: "light" | "dark";
  titleHi?: string;
  taglineEn?: string;
  logoUrl?: string;
}

export function MastheadLogo({
  variant = "light",
  titleHi = "ताज़ा समाचार",
  taglineEn = "Taaza Samachar",
  logoUrl,
}: MastheadLogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href="/"
      translate="no"
      aria-label={`${titleHi}, होम`}
      className="group inline-flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
    >
      <span
        aria-hidden="true"
        className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border transition-colors duration-150 sm:size-10 md:size-11 ${
          isDark
            ? "border-[#F5F5F5]/18 bg-[#24221F] text-[#FAF7F3]"
            : "border-rule bg-panel text-ink group-hover:border-accent/45"
        }`}
      >
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt=""
            width={44}
            height={44}
            className="size-full object-cover"
          />
        ) : (
          <>
            <svg
              viewBox="0 0 32 32"
              className="size-5 sm:size-6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="5"
                y="6"
                width="16"
                height="20"
                rx="3"
                className={
                  isDark
                    ? "fill-[#FAF7F3]/10 stroke-[#FAF7F3]/85"
                    : "fill-surface stroke-ink"
                }
                strokeWidth="1.75"
              />
              <path
                d="M21 12H24.5C25.8807 12 27 13.1193 27 14.5V23C27 24.6569 25.6569 26 24 26H19"
                className={isDark ? "stroke-[#D8B7A2]" : "stroke-accent"}
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <rect
                x="8.5"
                y="10"
                width="9"
                height="3.2"
                rx="1"
                className={isDark ? "fill-[#E5A38D]" : "fill-accent"}
              />
              <line
                x1="8.5"
                y1="16.5"
                x2="17.5"
                y2="16.5"
                className={isDark ? "stroke-[#FAF7F3]/75" : "stroke-ink/75"}
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <line
                x1="8.5"
                y1="20.5"
                x2="14.5"
                y2="20.5"
                className={isDark ? "stroke-[#FAF7F3]/50" : "stroke-ink/50"}
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <span
              className={`absolute -top-0.5 -right-0.5 size-2.5 rounded-full ring-2 ${
                isDark
                  ? "bg-accent-light ring-[#24221F]"
                  : "bg-accent ring-surface"
              }`}
            />
          </>
        )}
      </span>

      <span className="flex min-w-0 flex-col items-start gap-0.5 whitespace-nowrap">
        <span
          className={`hindi-matra-safe font-headline-hi text-[20px] font-bold leading-[1.28] tracking-[-0.015em] transition-colors duration-150 min-[390px]:text-[23px] md:text-[31px] ${
            isDark ? "text-[#FAF7F3]" : "text-ink group-hover:text-accent"
          }`}
        >
          {titleHi}
          <span
            className={isDark ? "text-accent-light" : "text-accent"}
            aria-hidden="true"
          >
            .
          </span>
        </span>
        <span
          className={`font-brand text-[10px] font-semibold leading-none tracking-[0.16em] uppercase ${
            isDark ? "text-on-charcoal-muted" : "text-muted"
          }`}
          lang="en"
        >
          {taglineEn}
        </span>
      </span>
    </Link>
  );
}
