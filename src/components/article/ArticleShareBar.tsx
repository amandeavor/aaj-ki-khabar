"use client";

import { Check, ChevronDown, Link2, MessageCircle } from "lucide-react";
import { useState } from "react";

interface ArticleShareBarProps {
  title: string;
  url: string;
}

export function ArticleShareBar({ title, url }: ArticleShareBarProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} — ${url}`)}`;
  const otherLinks = [
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: "Telegram", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}` },
  ];

  async function copyArticleLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div role="group" aria-label="लेख साझा करें" className="border-b border-rule pb-3">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 text-sm font-bold text-emerald-900 transition-colors duration-150 hover:bg-emerald-100 dark:border dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/70 sm:px-3.5"
          lang="en"
        >
          <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={copyArticleLink}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-canvas px-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-accent-wash sm:px-3.5"
        >
          {status === "copied" ? <Check className="size-4 text-emerald-800 dark:text-emerald-300" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
          {status === "copied" ? "लिंक कॉपी हुआ" : "लिंक कॉपी करें"}
        </button>
        <details className="group relative ms-auto sm:ms-0">
          <summary aria-label="साझा करने के और विकल्प" className="flex min-h-11 list-none cursor-pointer items-center gap-1 rounded-lg bg-canvas px-2.5 text-sm font-semibold hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent [&::-webkit-details-marker]:hidden sm:px-3.5">
            और
            <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ul className="absolute end-0 top-full z-10 mt-1 min-w-32 rounded-lg border border-rule bg-surface p-1.5 text-sm font-semibold shadow-md" lang="en">
            {otherLinks.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center rounded-md px-3 hover:bg-accent-wash hover:text-accent">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <p role="status" className={status === "error" ? "mt-2 text-xs font-semibold text-accent" : "sr-only"}>
        {status === "copied" ? <span>लिंक कॉपी हुआ</span> : null}
        {status === "error" ? "लिंक कॉपी नहीं हुआ। पता बार से लिंक कॉपी करें।" : null}
      </p>
    </div>
  );
}
