"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import type { CategoryOrRegion } from "@/types/cms";
import { MastheadLogo } from "./MastheadLogo";
import { ThemeToggle } from "./ThemeToggle";

const DEFAULT_NAV_ITEMS = [
  { label: "होम", href: "/" },
  { label: "देश", href: "/category/india", section: "india" },
  { label: "राज्य / शहर", href: "/state/uttarakhand" },
  { label: "राजनीति", href: "/category/politics", section: "politics" },
  { label: "खेल", href: "/category/sports", section: "sports" },
  { label: "मनोरंजन", href: "/category/entertainment", section: "entertainment" },
  { label: "बिज़नेस", href: "/category/business", section: "business" },
  { label: "टेक", href: "/category/tech", section: "tech" },
];

interface HeaderAndNavProps {
  siteTitleHi?: string;
  siteTaglineEn?: string;
  navCategories?: CategoryOrRegion[];
}

export function HeaderAndNav({
  siteTitleHi,
  siteTaglineEn,
  navCategories = [],
}: HeaderAndNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const navItems: Array<{ label: string; href: string; section?: string }> =
    navCategories.length > 0
      ? [
          { label: "होम", href: "/" },
          ...navCategories.map((cat) => ({
            label: cat.name_hi,
            href: `/category/${cat.slug_en}`,
            section: cat.slug_en,
          })),
          { label: "राज्य / शहर", href: "/state/uttarakhand" },
        ]
      : DEFAULT_NAV_ITEMS;

  function isActive(item: { label: string; href: string; section?: string }) {
    if (pathname === item.href) return true;
    if (item.section) return pathname.startsWith(`/${item.section}/`);
    return item.href.startsWith("/state/") && pathname.startsWith("/state/");
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-rule bg-surface"
      onKeyDown={(event) => {
        if (event.key === "Escape" && drawerOpen) {
          setDrawerOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="site-shell flex min-h-[3.75rem] items-center justify-between gap-2 py-2 sm:gap-3 md:min-h-[5rem] md:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setDrawerOpen((open) => !open)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? "मोबाइल मेनू बंद करें" : "मोबाइल मेनू खोलें"}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-rule bg-panel/60 text-ink transition-colors hover:border-accent/55 hover:bg-panel sm:size-10 md:hidden"
          >
            {drawerOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>

          <nav
            id="mobile-nav-drawer"
            aria-label="सभी समाचार अनुभाग"
            hidden={!drawerOpen}
            className="absolute inset-x-0 top-full max-h-[65dvh] overflow-y-auto overscroll-contain border-b border-rule bg-surface md:hidden"
          >
            <ul className="site-shell grid grid-cols-2 gap-2 py-4 text-sm font-semibold">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={`block rounded-xl border px-3.5 py-2.5 transition-colors ${
                      isActive(item)
                        ? "border-accent bg-accent text-on-accent"
                        : "border-rule bg-panel/45 text-ink hover:border-accent/55"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <MastheadLogo titleHi={siteTitleHi} taglineEn={siteTaglineEn} />
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <form
            action="/search"
            method="get"
            role="search"
            className="hidden h-10 items-center rounded-full border border-rule bg-panel/60 px-3.5 transition-colors focus-within:border-accent focus-within:bg-surface md:flex"
          >
            <input
              type="search"
              name="q"
              placeholder="ख़बरें खोजें…"
              aria-label="समाचार खोज शब्द"
              className="h-full w-44 bg-transparent pr-2 text-sm text-ink placeholder:text-muted focus:outline-none lg:w-56"
            />
            <button
              type="submit"
              aria-label="खोजें"
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-accent-wash hover:text-accent"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
          </form>

          <ThemeToggle />

          <Link
            href="/search"
            aria-label="ख़बरें खोजें"
            className="grid size-9 place-items-center rounded-full border border-rule bg-panel/60 text-ink transition-colors hover:border-accent/55 hover:bg-panel sm:size-10 md:hidden"
          >
            <Search className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Single-Row Section Navigation */}
      <nav aria-label="मुख्य श्रेणियां" className="border-t border-rule/70 bg-surface">
        <div className="site-shell">
          <ul className="nav-scroll -mx-1 flex items-center gap-1 overflow-x-auto px-1 py-2 text-[15px] font-semibold whitespace-nowrap md:gap-1.5">
            {navItems.map((item) => {
              const active = isActive(item);
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`inline-flex min-h-8 items-center rounded-full px-3.5 py-1 transition-colors duration-150 ${
                      active
                        ? "bg-accent font-bold text-on-accent"
                        : "text-ink hover:bg-panel/80 hover:text-accent"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
