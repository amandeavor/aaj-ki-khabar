"use client";

import { Home, MapPin, Newspaper, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MOBILE_TABS = [
  { label: "होम", href: "/", match: "/", Icon: Home },
  { label: "देश", href: "/category/india", match: "/category/india", Icon: Newspaper },
  { label: "शहर", href: "/state/uttarakhand", match: "/state/", Icon: MapPin },
  { label: "खोज", href: "/search", match: "/search", Icon: Search },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="मोबाइल त्वरित नेविगेशन"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4 divide-x divide-rule">
        {MOBILE_TABS.map(({ label, href, match, Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(match);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[12px] font-bold tracking-wide transition-colors focus-visible:-outline-offset-3 ${
                  active
                    ? "bg-accent text-on-accent"
                    : "text-ink hover:bg-panel/70 hover:text-accent"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
