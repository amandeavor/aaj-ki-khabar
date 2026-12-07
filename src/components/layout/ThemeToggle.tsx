"use client";

import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "ts-theme";
const LEGACY_STORAGE_KEY = "akk-theme";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    const nextDark = !isDark;
    root.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light");
      localStorage.removeItem(LEGACY_STORAGE_KEY);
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
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-rule bg-panel/60 text-ink transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-on-accent"
    >
      <Moon className="block size-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
    </button>
  );
}
