"use client";

import {
  ExternalLink,
  FileText,
  Home,
  MapPin,
  Newspaper,
  Search,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { stegaClean } from "next-sanity";
import type { NavIconType, NavMenuItem } from "@/types/cms";

const FALLBACK_MOBILE_TABS: NavMenuItem[] = [
  { key: "home", label_hi: "होम", target_type: "home", href: "/", icon: "home" },
  { key: "india", label_hi: "देश", target_type: "category", href: "/category/india", icon: "news" },
  { key: "state", label_hi: "शहर", target_type: "region", href: "/state/uttarakhand", icon: "state" },
  { key: "search", label_hi: "खोज", target_type: "search", href: "/search", icon: "search" },
];

const ICON_MAP: Record<NavIconType, typeof Home> = {
  home: Home,
  news: Newspaper,
  state: MapPin,
  search: Search,
  page: FileText,
  link: ExternalLink,
};

export function MobileBottomNav({ items = [] }: { items?: NavMenuItem[] }) {
  const pathname = usePathname();
  const tabs = (items.length > 0 ? items : FALLBACK_MOBILE_TABS).slice(0, 5);
  const gridColsClass =
    tabs.length === 5
      ? "grid-cols-5"
      : tabs.length === 3
        ? "grid-cols-3"
        : tabs.length === 2
          ? "grid-cols-2"
          : "grid-cols-4";

  return (
    <nav
      aria-label="मोबाइल त्वरित नेविगेशन"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className={`grid ${gridColsClass} divide-x divide-rule`}>
        {tabs.map((tab) => {
          const cleanHref = stegaClean(tab.href);
          const cleanIcon = stegaClean(tab.icon) as NavIconType | undefined;
          const Icon = (cleanIcon && ICON_MAP[cleanIcon]) || Newspaper;
          const isExternal = tab.target_type === "external" && cleanHref.startsWith("http");
          const active =
            !isExternal &&
            (cleanHref === "/"
              ? pathname === "/"
              : cleanHref.startsWith("/state/")
                ? pathname.startsWith("/state/")
                : pathname.startsWith(cleanHref));

          return (
            <li key={stegaClean(tab.key) || cleanHref}>
              {isExternal ? (
                <a
                  href={cleanHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[12px] font-bold tracking-wide text-ink transition-[colors,transform] duration-150 ease-[var(--ease-out)] hover:bg-panel/70 hover:text-accent active:scale-[0.96] focus-visible:-outline-offset-3"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full px-1">{tab.label_hi}</span>
                </a>
              ) : (
                <Link
                  href={cleanHref}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[12px] font-bold tracking-wide transition-[colors,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.96] focus-visible:-outline-offset-3 ${
                    active
                      ? "bg-accent text-on-accent"
                      : "text-ink hover:bg-panel/70 hover:text-accent"
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full px-1">{tab.label_hi}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
