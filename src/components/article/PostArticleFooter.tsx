import { ArrowUpRight, Tag } from "lucide-react";
import Link from "next/link";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import { isValidHttpOrRelativeUrl } from "@/lib/urls";
import type { Article, Author, TagItem } from "@/types/cms";

interface PostArticleFooterProps {
  tags: TagItem[];
  author: Author;
  relatedArticles: Article[];
  showAuthorBio?: boolean;
  showRelated?: boolean;
}

export function PostArticleFooter({
  tags,
  author,
  relatedArticles,
  showAuthorBio = true,
  showRelated = true,
}: PostArticleFooterProps) {
  return (
    <div className="space-y-8 border-t border-rule pt-6">
      {/* Clickable Topic Tags */}
      {tags && tags.length > 0 ? (
        <section
          aria-label="संबंधित विषय टैग"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 meta-mono text-[11px] text-muted">
            <Tag className="size-3.5 text-accent" aria-hidden="true" />
            <span>Tags</span>
          </span>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/search?q=${encodeURIComponent(tag.name_hi)}`}
              className="rounded-full border border-rule bg-surface px-3 py-1 text-[13px] font-semibold text-ink transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              #{tag.name_hi}
            </Link>
          ))}
        </section>
      ) : null}

      {/* Author Bio Box (E-E-A-T) */}
      {showAuthorBio ? (
        <section
          aria-label="लेखक परिचय"
          className="flex flex-col items-start gap-4 rounded-xl border border-rule bg-panel p-5 sm:flex-row sm:items-center"
        >
          <div className="size-16 shrink-0 overflow-hidden rounded-full border border-rule bg-surface">
            <NewsImage
              src={author.avatar_url}
              alt={author.name_hi}
              fallbackSrc="/images/author-placeholder.svg"
              width={128}
              height={128}
              sizes="64px"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <Link
                href={`/author/${author.slug}`}
                className="text-lg font-bold text-ink hover:text-accent hover:underline"
              >
                {author.name_hi}
              </Link>
              <span className="text-[13px] font-semibold text-muted">
                · {author.designation_hi}
              </span>
            </div>
            {author.bio_hi ? (
              <p className="text-sm leading-[1.75] text-muted">{author.bio_hi}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={`/author/${author.slug}`}
                className="inline-flex items-center gap-1 text-[13px] font-bold text-accent underline-offset-4 hover:underline"
              >
                <span>लेखक के सभी समाचार</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              {author.social_links?.x && isValidHttpOrRelativeUrl(author.social_links.x) ? (
                <a
                  href={author.social_links.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-brand text-[12px] font-semibold text-muted hover:text-ink hover:underline"
                >
                  <span>X Profile</span>
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Related Stories Grid */}
      {showRelated && relatedArticles.length > 0 ? (
        <section aria-label="संबंधित ख़बरें" className="space-y-4">
          <div className="section-heading">
            <h2 className="section-title">
              संबंधित ख़बरें<span className="text-accent" aria-hidden="true">.</span>
            </h2>
          </div>
          <div className="grid gap-4 min-[540px]:grid-cols-2">
            {relatedArticles.slice(0, 4).map((item) => (
              <StandardGridCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
