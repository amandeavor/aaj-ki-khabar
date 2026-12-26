"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { stegaClean } from "next-sanity";
import { useRef, useState } from "react";
import type { NavMenuItem } from "@/types/cms";
import { MastheadLogo } from "./MastheadLogo";
import { ThemeToggle } from "./ThemeToggle";

const FALLBACK_NAV_ITEMS: NavMenuItem[] = [
  { key: "home", label_hi: "होम", target_type: "home", href: "/" },
  { key: "india", label_hi: "देश", target_type: "category", href: "/category/india", section: "india" },
  { key: "state", label_hi: "राज्य / शहर", target_type: "region", href: "/state/uttarakhand" },
  { key: "politics", label_hi: "राजनीति", target_type: "category", href: "/category/politics", section: "politics" },
  { key: "sports", label_hi: "खेल", target_type: "category", href: "/category/sports", section: "sports" },
  { key: "entertainment", label_hi: "मनोरंजन", target_type: "category", href: "/category/entertainment", section: "entertainment" },
  { key: "business", label_hi: "बिज़नेस", target_type: "category", href: "/category/business", section: "business" },
  { key: "tech", label_hi: "टेक", target_type: "category", href: "/category/tech", section: "tech" },
];

interface HeaderAndNavProps {
  siteTitleHi?: string;
  siteTaglineEn?: string;
  siteLogoUrl?: string;
  menuItems?: NavMenuItem[];
}

export function HeaderAndNav({
  siteTitleHi,
  siteTaglineEn,
  siteLogoUrl,
  menuItems = [],
}: HeaderAndNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const navItems = menuItems.length > 0 ? menuItems : FALLBACK_NAV_ITEMS;

  function isActive(item: NavMenuItem) {
    const cleanHref = stegaClean(item.href);
    const cleanSection = stegaClean(item.section);
    if (pathname === cleanHref) return true;
    if (cleanSection) return pathname.startsWith(`/${cleanSection}/`);
    return cleanHref.startsWith("/state/") && pathname.startsWith("/state/");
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
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-rule bg-panel/60 text-ink transition-[colors,transform] duration-150 ease-[var(--ease-out)] hover:border-accent/55 hover:bg-panel active:scale-[0.95] md:hidden"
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
              {navItems.map((item) => {
                const cleanHref = stegaClean(item.href);
                const isExternal = item.target_type === "external" && cleanHref.startsWith("http");
                return (
                  <li key={stegaClean(item.key) || cleanHref}>
                    {isExternal ? (
                      <a
                        href={cleanHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setDrawerOpen(false)}
                        className="block rounded-xl border border-rule bg-panel/45 px-3.5 py-2.5 text-ink transition-colors hover:border-accent/55"
                      >
                        {item.label_hi}
                      </a>
                    ) : (
                      <Link
                        href={cleanHref}
                        aria-current={pathname === cleanHref ? "page" : undefined}
                        onClick={() => setDrawerOpen(false)}
                        className={`block rounded-xl border px-3.5 py-2.5 transition-[colors,transform] duration-150 active:scale-[0.98] ${
                          isActive(item)
                            ? "border-accent bg-accent text-on-accent"
                            : "border-rule bg-panel/45 text-ink hover:border-accent/55"
                        }`}
                      >
                        {item.label_hi}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <MastheadLogo
            titleHi={siteTitleHi}
            taglineEn={siteTaglineEn}
            logoUrl={siteLogoUrl}
          />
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
              const cleanHref = stegaClean(item.href);
              const isExternal = item.target_type === "external" && cleanHref.startsWith("http");
              const active = !isExternal && isActive(item);
              return (
                <li key={stegaClean(item.key) || cleanHref} className="shrink-0">
                  {isExternal ? (
                    <a
                      href={cleanHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center rounded-full px-3.5 py-1 text-ink transition-colors duration-150 hover:bg-panel/80 hover:text-accent"
                    >
                      {item.label_hi}
                    </a>
                  ) : (
                    <Link
                      href={cleanHref}
                      aria-current={pathname === cleanHref ? "page" : undefined}
                      className={`inline-flex min-h-8 items-center rounded-full px-3.5 py-1 transition-colors duration-150 ${
                        active
                          ? "bg-accent font-bold text-on-accent"
                          : "text-ink hover:bg-panel/80 hover:text-accent"
                      }`}
                    >
                      {item.label_hi}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
