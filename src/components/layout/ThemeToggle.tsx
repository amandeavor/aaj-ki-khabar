"use client";

import { Moon, Sun } from "lucide-react";
import { type MouseEvent, useRef } from "react";

const STORAGE_KEY = "ts-theme";
const LEGACY_STORAGE_KEY = "akk-theme";

type DocumentWithTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function ThemeToggle() {
  const timerRef = useRef<number | null>(null);

  function applyTheme(nextDark: boolean) {
    const root = document.documentElement;
    root.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light");
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors in private browsing modes
    }
  }

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      applyTheme(nextDark);
      return;
    }

    const doc = document as DocumentWithTransition;
    if (typeof doc.startViewTransition === "function") {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = Math.round(rect.left + rect.width / 2);
      const y = Math.round(rect.top + rect.height / 2);
      const maxRadius = Math.ceil(
        Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )
      );

      root.style.setProperty("--theme-x", `${x}px`);
      root.style.setProperty("--theme-y", `${y}px`);
      root.style.setProperty("--theme-r", `${maxRadius}px`);

      // Temporarily pause individual element color transitions so the new
      // theme snapshot captures instantly at final target colors (zero frame tear).
      root.classList.add("vt-switching");
      const transition = doc.startViewTransition(() => {
        applyTheme(nextDark);
      });
      void transition.finished.finally(() => {
        root.classList.remove("vt-switching");
      });
      return;
    }

    // Fallback smooth crossfade if View Transitions API is not supported
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    root.classList.add("theme-transitioning");
    applyTheme(nextDark);
    timerRef.current = window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
      timerRef.current = null;
    }, 300);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="थीम बदलें (लाइट / डार्क मोड)"
      title="लाइट / डार्क मोड बदलें"
      className="group relative grid size-11 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-rule bg-panel/60 text-ink transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-on-accent md:size-10"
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
