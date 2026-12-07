"use client";

import { Moon, Sun } from "lucide-react";
import { useRef } from "react";

const STORAGE_KEY = "ts-theme";
const LEGACY_STORAGE_KEY = "akk-theme";

export function ThemeToggle() {
  const timerRef = useRef<number | null>(null);

  function toggleTheme() {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReducedMotion) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      root.classList.add("theme-transitioning");
      timerRef.current = window.setTimeout(() => {
        root.classList.remove("theme-transitioning");
        timerRef.current = null;
      }, 320);
    }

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
      className="group relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-rule bg-panel/60 text-ink transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-on-accent sm:size-10"
    >
      <Moon
        className="size-4 transition-transform duration-300 group-hover:-rotate-12 dark:hidden"
        aria-hidden="true"
      />
      <Sun
        className="hidden size-4 transition-transform duration-300 group-hover:rotate-45 dark:block"
        aria-hidden="true"
      />
    </button>
  );
}
