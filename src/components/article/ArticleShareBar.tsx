"use client";

import { ArrowUpRight, Check, ChevronDown, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ArticleShareBarProps {
  title: string;
  url: string;
}

export function ArticleShareBar({ title, url }: ArticleShareBarProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        detailsRef.current?.open &&
        !detailsRef.current.contains(event.target as Node)
      ) {
        detailsRef.current.open = false;
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && detailsRef.current?.open) {
        detailsRef.current.open = false;
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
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
    <div role="group" aria-label="लेख साझा करें" className="border-b border-rule pb-4">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-accent bg-accent px-3.5 meta-mono text-[11px] font-bold text-on-accent transition-colors duration-150 hover:opacity-90"
          lang="en"
        >
          <span>WhatsApp</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={copyArticleLink}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-rule bg-surface px-3.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-accent/55 hover:bg-panel"
        >
          {status === "copied" ? (
            <Check className="size-3.5 text-accent" aria-hidden="true" />
          ) : (
            <Link2 className="size-3.5" aria-hidden="true" />
          )}
          {status === "copied" ? "लिंक कॉपी हुआ" : "लिंक कॉपी करें"}
        </button>

        <details ref={detailsRef} className="group relative ms-auto sm:ms-0">
          <summary
            aria-label="साझा करने के और विकल्प"
            className="flex min-h-10 list-none cursor-pointer items-center gap-1 rounded-lg border border-rule bg-panel px-3 text-xs font-semibold transition-colors hover:border-accent/55 [&::-webkit-details-marker]:hidden"
          >
            और
            <ChevronDown className="size-3.5 transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ul
            className="absolute end-0 top-full z-10 mt-1.5 min-w-36 rounded-xl border border-rule bg-surface p-1.5 text-xs font-semibold shadow-lg"
            lang="en"
          >
            {otherLinks.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (detailsRef.current) detailsRef.current.open = false;
                  }}
                  className="flex min-h-9 items-center justify-between rounded-lg px-3 transition-colors hover:bg-accent hover:text-on-accent"
                >
                  <span>{label}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>

      <p role="status" className={status === "error" ? "mt-2 text-xs font-semibold text-accent-dark" : "sr-only"}>
        {status === "copied" ? <span>लिंक कॉपी हुआ</span> : null}
        {status === "error" ? "लिंक कॉपी नहीं हुआ। पता बार से लिंक कॉपी करें।" : null}
      </p>
    </div>
  );
}
