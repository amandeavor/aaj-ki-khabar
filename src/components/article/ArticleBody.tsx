import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Link from "next/link";
import { AdSlotContainer } from "@/components/ui/AdSlotContainer";
import { NewsImage } from "@/components/ui/NewsImage";
import type {
  ArticleBodyBlock,
  FactCheckBlock,
  InlineAdBlock,
  InlineImageBlock,
  ReadAlsoBlock,
  SocialEmbedBlock,
} from "@/types/cms";
import { SocialEmbedFacade } from "./SocialEmbedFacade";

// Defined outside component render per portable-text-serialization rules
// Zero italics on Hindi text per typography guardrails
const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-[17px] leading-[1.8] text-ink sm:text-lg">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="border-b border-rule pt-3 pb-2 font-editorial text-2xl text-ink md:text-[26px]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="pt-2 font-editorial text-xl md:text-2xl leading-[1.35] text-ink">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-y border-rule-strong bg-panel/60 px-5 py-5 font-editorial text-lg md:text-[1.375rem] not-italic leading-[1.65] text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc pl-6 space-y-2 text-[17px] leading-[1.85] text-ink">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal pl-6 space-y-2 text-[17px] leading-[1.85] text-ink">
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      const isExternal = !href.startsWith("/");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
        >
          {children}
        </a>
      );
    },
    internalLink: ({ children, value }) => {
      const categorySlug = value?.categorySlug || "india";
      const slug = value?.slug || "";
      if (!slug) return <>{children}</>;
      return (
        <Link
          href={`/${categorySlug}/${slug}`}
          className="font-semibold text-accent underline underline-offset-4 hover:text-accent-dark"
        >
          {children}
        </Link>
      );
    },
  },
  types: {
    image: ({ value }: { value: InlineImageBlock }) => (
      <figure className="overflow-hidden rounded-xl border border-rule bg-panel p-2">
        <div className="aspect-video w-full overflow-hidden rounded-lg">
          <NewsImage
            src={value.asset_url || "/images/news-placeholder.svg"}
            alt={value.alt_text_hi || "समाचार चित्र"}
            width={960}
            height={540}
          />
        </div>
        {value.caption_hi || value.credit ? (
          <figcaption className="mt-2 flex flex-wrap justify-between gap-2 px-1 text-xs text-muted">
            <span>{value.caption_hi}</span>
            {value.credit ? (
              <span className="font-semibold text-muted">{value.credit}</span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    ),
    readAlso: ({ value }: { value: ReadAlsoBlock }) => {
      if (!value?.article?.slug_en) return null;
      return (
        <aside className="rounded-xl border border-rule bg-panel/80 p-4 transition-colors duration-150 hover:border-accent/40">
          <span className="inline-block rounded-full bg-accent-wash px-2.5 py-0.5 text-[11px] font-bold text-accent">
            {value.label_hi || "यह भी पढ़ें"}
          </span>
          <Link
            href={`/${value.article.category_slug}/${value.article.slug_en}`}
            className="mt-1.5 block text-base font-bold leading-[1.45] text-ink hover:text-accent hover:underline"
          >
            {value.article.title_hi} →
          </Link>
        </aside>
      );
    },
    factCheck: ({ value }: { value: FactCheckBlock }) => (
      <aside className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-2 dark:border-amber-700/60 dark:bg-amber-950/30">
        <span className="inline-block rounded-full bg-amber-900 px-3 py-0.5 text-xs font-bold text-white dark:bg-amber-600 dark:text-amber-50">
          {value.verdict_hi || "तथ्य जांच"}
        </span>
        <p className="text-sm leading-[1.75] text-ink">
          <strong>दावा:</strong> {value.claim_hi}
        </p>
        <p className="text-sm leading-[1.75] text-ink">
          <strong>सच्चाई:</strong> {value.truth_hi}
        </p>
      </aside>
    ),
    inlineAd: ({ value }: { value: InlineAdBlock }) => (
      <div className="py-2">
        <AdSlotContainer
          slotKey={value?.slot_key || "article_inline_1"}
          variant="rectangle"
        />
      </div>
    ),
    socialEmbed: ({ value }: { value: SocialEmbedBlock }) => (
      <SocialEmbedFacade
        platform={value.platform || "youtube"}
        url={value.url}
        title={value.title_hi}
      />
    ),
  },
};

interface ArticleBodyProps {
  highlights: string[];
  body: ArticleBodyBlock[];
}

export function ArticleBody({ highlights, body }: ArticleBodyProps) {
  return (
    <div className="space-y-6">
      {/* Key Highlights ("प्रमुख बिंदु") */}
      {highlights && highlights.length > 0 ? (
        <section
          aria-label="प्रमुख बिंदु"
          className="rounded-xl border border-accent/20 bg-accent-wash/80 p-4 sm:p-5"
        >
          <h2 className="mb-2.5 font-editorial text-xl text-ink">प्रमुख बिंदु</h2>
          <ul className="list-disc space-y-2 pl-5 text-[0.9375rem] leading-[1.7] text-ink marker:text-accent md:text-base">
            {highlights.map((point, index) => (
              <li key={`${index}-${point.slice(0, 12)}`}>{point}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Portable Text Body */}
      <div className="space-y-6 text-[18px] leading-[1.85]">
        <PortableText
          value={body as unknown as Parameters<typeof PortableText>[0]["value"]}
          components={portableTextComponents}
          onMissingComponent={false}
        />
      </div>
    </div>
  );
}
