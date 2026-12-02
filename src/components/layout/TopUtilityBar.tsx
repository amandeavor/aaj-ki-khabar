"use client";

import { CalendarDays, MapPin } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { CategoryOrRegion } from "@/types/cms";

const SOCIAL_LINKS = [
  { label: "WhatsApp", href: "https://whatsapp.com/channel/aajkikhabar" },
  { label: "Telegram", href: "https://t.me/aajkikhabar" },
  { label: "YouTube", href: "https://youtube.com/@aajkikhabar" },
  { label: "X", href: "https://x.com/aajkikhabar" },
  { label: "Instagram", href: "https://instagram.com/aajkikhabar" },
];

interface TopUtilityBarProps {
  dateLabel: string;
  dateTime: string;
  regions: CategoryOrRegion[];
}

export function TopUtilityBar({ dateLabel, dateTime, regions }: TopUtilityBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const selectedRegion = regions.find((region) => pathname === `/state/${region.slug_en}`);

  return (
    <div className="border-b border-rule bg-panel text-xs text-muted">
      <div className="site-shell flex min-h-9 items-center justify-between gap-x-3 gap-y-0.5 max-[360px]:flex-wrap">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
          <time
            className="leading-snug"
            dateTime={dateTime}
          >
            {dateLabel}
          </time>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex shrink-0 items-center gap-1">
            <MapPin className="size-3.5 text-accent" aria-hidden="true" />
            <select
              aria-label="शहर या राज्य चुनें"
              value={selectedRegion?.slug_en ?? ""}
              onChange={(event) => router.push(`/state/${event.target.value}`)}
              className="min-h-9 max-w-32 cursor-pointer bg-transparent pr-1 text-xs font-semibold text-ink"
            >
              <option value="" disabled>राज्य चुनें</option>
              {regions.map((region) => (
                <option key={region.id} value={region.slug_en}>
                  {region.name_hi}
                </option>
              ))}
            </select>
          </label>
          <div className="hidden items-center gap-4 border-l border-rule pl-4 font-brand text-xs lg:flex" lang="en">
            {SOCIAL_LINKS.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
