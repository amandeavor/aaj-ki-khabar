"use client";

import { Menu, Newspaper, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { MastheadLogo } from "./MastheadLogo";
import { ThemeToggle } from "./ThemeToggle";

const PRIMARY_NAV_ITEMS = [
  { label: "होम", href: "/" },
  { label: "देश", href: "/category/india", section: "india" },
  { label: "राज्य / शहर", href: "/state/uttarakhand" },
  { label: "राजनीति", href: "/category/politics", section: "politics" },
  { label: "खेल", href: "/category/sports", section: "sports" },
  { label: "मनोरंजन", href: "/category/entertainment", section: "entertainment" },
  { label: "बिज़नेस", href: "/category/business", section: "business" },
  { label: "टेक", href: "/category/tech", section: "tech" },
  { label: "वीडियो", href: "/category/video", section: "video" },
];

export function HeaderAndNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  function isActive(item: (typeof PRIMARY_NAV_ITEMS)[number]) {
    if (pathname === item.href) return true;
    if (item.section) return pathname.startsWith(`/${item.section}/`);
    return item.href.startsWith("/state/") && pathname.startsWith("/state/");
  }

  return (
    <header
      className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm shadow-[0_1px_3px_rgba(39,37,31,0.06)]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && drawerOpen) {
          setDrawerOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="site-shell flex min-h-[4rem] items-center justify-between gap-3 py-2 md:min-h-[5rem] md:py-2.5">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setDrawerOpen((open) => !open)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? "मोबाइल मेनू बंद करें" : "मोबाइल मेनू खोलें"}
            className="-ml-1.5 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-ink hover:bg-accent-wash md:hidden"
          >
            {drawerOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
          <nav
            id="mobile-nav-drawer"
            aria-label="सभी समाचार अनुभाग"
            hidden={!drawerOpen}
            className="absolute inset-x-0 top-full max-h-[65dvh] overflow-y-auto overscroll-contain border-b border-rule bg-surface shadow-lg md:hidden"
          >
            <ul className="site-shell grid grid-cols-2 gap-2 py-4 text-sm font-semibold">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={`block rounded-lg px-3 py-2.5 ${isActive(item) ? "bg-accent-wash text-accent" : "bg-canvas text-ink hover:text-accent"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/epaper" onClick={() => setDrawerOpen(false)} className="block rounded-lg bg-canvas px-3 py-2.5 text-ink hover:text-accent">
                  ई-पेपर
                </Link>
              </li>
            </ul>
          </nav>
          <MastheadLogo />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <form action="/search" method="get" role="search" className="hidden h-11 items-center rounded-lg border border-rule-strong bg-canvas focus-within:border-accent md:flex">
            <input
              type="search"
              name="q"
              placeholder="ख़बरें खोजें"
              aria-label="समाचार खोज शब्द"
              className="h-full w-44 rounded-l-lg bg-transparent pl-3.5 text-sm text-ink placeholder:text-muted lg:w-60"
            />
            <button
              type="submit"
              aria-label="खोजें"
              className="grid h-full w-11 shrink-0 cursor-pointer place-items-center rounded-r-lg text-ink hover:text-accent"
            >
              <Search className="size-[1.125rem]" aria-hidden="true" />
            </button>
          </form>
          <ThemeToggle />
          <Link
            href="/epaper"
            className="hidden min-h-11 items-center gap-2 rounded-lg bg-charcoal px-4 text-sm font-bold whitespace-nowrap text-white transition-colors duration-150 hover:bg-ink dark:border dark:border-rule-strong dark:bg-panel dark:text-ink dark:hover:border-accent dark:hover:bg-accent-wash dark:hover:text-accent md:inline-flex"
          >
            <Newspaper className="size-[1.125rem]" aria-hidden="true" />
            ई-पेपर
          </Link>
          <Link
            href="/search"
            aria-label="ख़बरें खोजें"
            className="grid size-10 place-items-center rounded-lg border border-rule text-ink hover:bg-accent-wash md:hidden"
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <nav aria-label="मुख्य श्रेणियां" className="border-y border-rule bg-canvas text-ink">
        <div className="site-shell">
          <ul className="nav-scroll -mx-2 flex items-stretch overflow-x-auto px-2 text-sm font-semibold whitespace-nowrap md:gap-2">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex min-h-10 items-center border-b-2 px-3 pt-0.5 transition-colors duration-150 focus-visible:-outline-offset-4 md:min-h-11 md:px-4 ${
                    isActive(item)
                      ? "border-accent bg-accent-wash/80 font-bold text-accent"
                      : "border-transparent text-ink hover:bg-panel/80 hover:text-accent"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
