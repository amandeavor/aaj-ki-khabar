"use client";

import { Flame, Home, MapPin, PlaySquare, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MOBILE_TABS = [
  { label: "होम", href: "/", match: "/", icon: Home },
  { label: "ताज़ा", href: "/#latest-wire", match: "/#latest-wire", icon: Flame },
  { label: "शहर", href: "/state/uttarakhand", match: "/state/", icon: MapPin },
  { label: "वीडियो", href: "/category/video", match: "/category/video", icon: PlaySquare },
  { label: "खोज", href: "/search", match: "/search", icon: Search },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="मोबाइल त्वरित नेविगेशन"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_#27251f0a] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : tab.match.startsWith("/#")
              ? false
              : pathname.startsWith(tab.match);

          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold focus-visible:-outline-offset-3 ${
                  active
                    ? "text-accent"
                    : "text-muted hover:text-accent"
                }`}
              >
                <span className={`rounded-full px-3 py-1 ${active ? "bg-accent-wash" : ""}`}>
                  <Icon className="size-[1.125rem]" aria-hidden="true" />
                </span>
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
