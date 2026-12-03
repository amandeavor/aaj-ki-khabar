import { ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { NewsImage } from "@/components/ui/NewsImage";
import { formatRelativeHindi } from "@/lib/hindi";
import type { VideoReportItem, VisualStoryItem } from "@/types/cms";

interface VisualAndVideoStripProps {
  visualStories: VisualStoryItem[];
  videoReports: VideoReportItem[];
}

export function VisualAndVideoStrip({
  visualStories,
  videoReports,
}: VisualAndVideoStripProps) {
  return (
    <section
      aria-label="वेब स्टोरीज़ और वीडियो रिपोर्ट"
      className="space-y-8 rounded-2xl border border-transparent bg-charcoal px-4 py-6 text-white [--focus-color:var(--color-accent-light)] dark:border-rule sm:px-6 lg:px-8 lg:py-8"
    >
      {/* 9:16 Web Stories Strip */}
      <div className="space-y-4">
        <div className="border-b border-white/15 pb-2.5">
          <h2 className="section-title text-white">वेब स्टोरीज़</h2>
        </div>

        <div className="nav-scroll flex snap-x gap-4 overflow-x-auto pb-2">
          {visualStories.map((story) => (
            <article
              key={story.id}
              className="group relative w-[160px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/15 bg-black/50 transition-colors duration-200 hover:border-white/40 sm:w-[185px]"
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden">
                <NewsImage
                  src={story.cover_image_url}
                  alt={story.title_hi}
                  fallbackSrc="/images/story-placeholder.svg"
                  width={360}
                  height={640}
                  sizes="185px"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />

                {/* Bottom Gradient Text Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 pt-10">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-on-charcoal-muted mb-1">
                    <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold text-white dark:bg-[#B83B22]">
                      {story.category_hi}
                    </span>
                    <span className="tabular-nums">{story.slides_count} स्लाइड</span>
                  </div>
                  <h3 className="text-sm font-bold leading-[1.35] text-white">
                    {story.title_hi}
                  </h3>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 16:9 Video Reports Strip */}
      <div className="space-y-4">
        <div className="section-heading border-white/15">
          <h2 className="section-title text-white">वीडियो रिपोर्ट्स</h2>
          <Link href="/category/video" className="section-link text-accent-light hover:text-white">
            और वीडियो
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {videoReports.map((video) => (
            <article
              key={video.id}
              className="group rounded-xl border border-white/15 bg-white/5 p-3 hover:border-white/35"
            >
              <a
                href={video.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black/50">
                  <NewsImage
                    src={video.thumbnail_url}
                    alt={video.title_hi}
                    width={640}
                    height={360}
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Translucent Glass Play Button */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white group-hover:bg-accent">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </span>

                  <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-brand text-[11px] font-bold text-white tabular-nums backdrop-blur-sm">
                    {video.duration_label}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-xs text-on-charcoal-muted">
                  <span className="font-bold text-accent-light">
                    {video.category_hi}
                  </span>
                  <span aria-hidden="true">•</span>
                  <time dateTime={video.published_at}>
                    {formatRelativeHindi(video.published_at)}
                  </time>
                </div>
                <h3 className="mt-1 text-sm font-semibold leading-[1.4] text-white group-hover:text-accent-light">
                  {video.title_hi}
                </h3>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
