"use client";

import React, { Component, useState } from "react";

interface EmbedErrorBoundaryState {
  hasError: boolean;
}

class EmbedErrorBoundary extends Component<
  { children: React.ReactNode; fallbackUrl: string },
  EmbedErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallbackUrl: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): EmbedErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="border border-rule-strong bg-panel p-4 text-sm text-ink">
          <p className="font-semibold">बाहरी मीडिया लोड नहीं हो सका।</p>
          <a
            href={this.props.fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block meta-mono text-[11px] font-bold text-accent-dark underline"
          >
            मूल लिंक पर देखें ↗
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : null;
    }
    return null;
  } catch {
    return null;
  }
}

interface SocialEmbedFacadeProps {
  platform: "youtube" | "x" | "instagram";
  url: string;
  title: string;
}

function EmbedInner({ platform, url, title }: SocialEmbedFacadeProps) {
  const [loaded, setLoaded] = useState(false);

  const platformLabel =
    platform === "youtube"
      ? "YOUTUBE VIDEO"
      : platform === "x"
      ? "X (TWITTER) POST"
      : "INSTAGRAM POST";

  const ytEmbed = platform === "youtube" ? getYouTubeEmbedUrl(url) : null;

  return (
    <div className="rounded-xl border border-rule bg-panel p-4">
      {!loaded ? (
        <div className="flex min-h-[100px] flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="meta-mono text-[10px] font-bold text-accent-dark">
              {platformLabel}
            </span>
            <p className="mt-1 text-base font-bold text-ink">
              {title || platformLabel}
            </p>
            <p className="text-xs text-muted">
              डेटा व पेज गति बचाने के लिए यह एम्बेड क्लिक करने पर ही लोड होगा।
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="cursor-pointer rounded-lg border border-accent bg-accent px-4 py-2 meta-mono text-[11px] font-bold text-on-accent transition-colors duration-150 hover:opacity-90"
            >
              लोड करें ▶
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-rule bg-surface px-3 py-2 meta-mono text-[11px] font-semibold text-ink hover:border-accent/55 hover:bg-panel"
            >
              मूल पोस्ट ↗
            </a>
          </div>
        </div>
      ) : ytEmbed ? (
        <div className="aspect-video w-full overflow-hidden rounded-lg border border-rule bg-[#121212]">
          <iframe
            src={ytEmbed}
            title={title || "YouTube Video"}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg border border-rule bg-surface px-3 py-1.5 meta-mono text-[11px] font-bold hover:border-accent hover:bg-accent hover:text-on-accent"
          >
            {platformLabel} नए टैब में खोलें ↗
          </a>
        </div>
      )}
    </div>
  );
}

export function SocialEmbedFacade(props: SocialEmbedFacadeProps) {
  return (
    <EmbedErrorBoundary fallbackUrl={props.url}>
      <EmbedInner {...props} />
    </EmbedErrorBoundary>
  );
}
