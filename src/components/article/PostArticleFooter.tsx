import Link from "next/link";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import type { Article, Author, TagItem } from "@/types/cms";

interface PostArticleFooterProps {
  tags: TagItem[];
  author: Author;
  relatedArticles: Article[];
}

export function PostArticleFooter({
  tags,
  author,
  relatedArticles,
}: PostArticleFooterProps) {
  return (
    <div className="space-y-8 border-t border-rule pt-6">
      {/* Clickable Topic Tags */}
      {tags && tags.length > 0 ? (
        <section
          aria-label="संबंधित विषय टैग"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-sm font-bold text-muted">विषय टैग:</span>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/search?q=${encodeURIComponent(tag.name_hi)}`}
              className="rounded-full border border-rule bg-panel px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
            >
              #{tag.name_hi}
            </Link>
          ))}
        </section>
      ) : null}

      {/* Author Bio Card (E-E-A-T) */}
      <section
        aria-label="लेखक परिचय"
        className="rounded-2xl border border-rule bg-panel p-5 flex flex-col sm:flex-row gap-4 items-start"
      >
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-surface shadow-xs bg-rule">
          <NewsImage
            src={author.avatar_url}
            alt={author.name_hi}
            fallbackSrc="/images/author-placeholder.svg"
            width={128}
            height={128}
            sizes="64px"
          />
        </div>
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/author/${author.slug}`}
              className="text-lg font-bold text-ink hover:text-accent hover:underline"
            >
              {author.name_hi}
            </Link>
            <span className="text-xs font-semibold text-muted">
              • {author.designation_hi}
            </span>
          </div>
          <p className="text-sm leading-[1.75] text-muted">{author.bio_hi}</p>
          <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Link
              href={`/author/${author.slug}`}
              className="text-accent hover:underline"
            >
              लेखक के सभी समाचार देखें →
            </Link>
            {author.social_links?.x ? (
              <a
                href={author.social_links.x}
                target="_blank"
                rel="noopener noreferrer"
                className="font-brand text-muted hover:text-ink hover:underline"
              >
                X Profile
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* 4-card Related Stories Grid */}
      {relatedArticles.length > 0 ? (
        <section aria-label="संबंधित ख़बरें" className="space-y-4">
          <div className="section-heading">
            <h2 className="section-title">संबंधित ख़बरें</h2>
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
