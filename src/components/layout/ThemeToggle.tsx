"use client";

import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "akk-theme";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    const nextDark = !isDark;
    root.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in private browsing modes
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="थीम बदलें (लाइट / डार्क मोड)"
      title="लाइट / डार्क मोड बदलें"
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-rule bg-canvas text-ink transition-colors duration-150 hover:border-accent/40 hover:bg-accent-wash hover:text-accent md:h-11 md:w-11"
    >
      <Moon className="block size-[1.125rem] dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-[1.125rem] dark:block" aria-hidden="true" />
    </button>
  );
}
