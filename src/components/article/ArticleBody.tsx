import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { NewsImage } from "@/components/ui/NewsImage";
import { isValidHttpOrRelativeUrl } from "@/lib/urls";
import type {
  ArticleBodyBlock,
  InlineImageBlock,
  SocialEmbedBlock,
} from "@/types/cms";
import { SocialEmbedFacade } from "./SocialEmbedFacade";

// Defined outside component render per portable-text-serialization rules
// Zero italics on Hindi text per typography guardrails
const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-[17px] font-normal leading-[1.78] text-ink md:text-[19px]">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="border-t border-rule-strong pt-4 pb-1 font-headline-hi text-[24px] font-bold leading-[1.4] tracking-[-0.01em] text-ink md:text-[28px]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="pt-2 text-[18px] font-bold leading-[1.4] text-ink md:text-[20px]">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="flex gap-3 rounded-xl border border-rule bg-panel px-5 py-5 not-italic text-lg leading-[1.7] text-ink md:text-[1.25rem]">
        <span aria-hidden="true" className="accent-serif text-4xl leading-none text-accent select-none">
          “
        </span>
        <div className="min-w-0 font-editorial">{children}</div>
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc space-y-2.5 pl-6 text-[17px] font-normal leading-[1.78] text-ink marker:text-accent md:text-[19px]">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal space-y-2.5 pl-6 text-[17px] font-normal leading-[1.78] text-ink marker:font-brand marker:text-sm marker:font-bold md:text-[19px]">
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const rawHref = typeof value?.href === "string" ? stegaClean(value.href) : "";
      if (!isValidHttpOrRelativeUrl(rawHref)) {
        return <span>{children}</span>;
      }
      const isExternal = !rawHref.startsWith("/");
      return (
        <a
          href={rawHref}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-semibold text-accent-dark underline underline-offset-4 hover:text-ink"
        >
          {children}
        </a>
      );
    },
    internalLink: ({ children, value }) => {
      if (value?.available === false) {
        return <span>{children}</span>;
      }
      const sectionSlug = value?.sectionSlug || value?.categorySlug || "india";
      const slug = value?.slug || "";
      if (!slug) return <>{children}</>;
      return (
        <Link
          href={`/${sectionSlug}/${slug}`}
          className="font-semibold text-accent-dark underline underline-offset-4 hover:text-ink"
        >
          {children}
        </Link>
      );
    },
  },
  types: {
    image: ({ value }: { value: InlineImageBlock }) => (
      <figure className="overflow-hidden rounded-xl border border-rule bg-panel">
        <div className="w-full overflow-hidden bg-panel">
          <NewsImage
            src={value.asset_url || "/images/news-placeholder.svg"}
            alt={value.alt_text_hi || "समाचार चित्र"}
            width={960}
            height={540}
            sizes="(max-width: 920px) 100vw, 700px"
            className="mx-auto h-auto max-h-[80vh] w-full object-contain"
          />
        </div>
        {value.caption_hi || value.credit ? (
          <figcaption className="flex flex-wrap justify-between gap-2 border-t border-rule px-3.5 py-2.5 text-xs text-muted">
            <span>{value.caption_hi}</span>
            {value.credit ? (
              <span className="meta-mono text-[10px] font-semibold text-ink">
                {value.credit}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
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
  const cleanBody = Array.isArray(body)
    ? body.filter((item) => {
        if (!item || item._type !== "block") return Boolean(item);
        const text = Array.isArray(item.children)
          ? item.children.map((c) => (typeof c?.text === "string" ? c.text : "")).join("")
          : "";
        return text.trim().length > 0;
      })
    : [];

  return (
    <div className="space-y-6">
      {highlights && highlights.length > 0 ? (
        <section
          aria-label="प्रमुख बिंदु"
          className="rounded-xl border border-rule bg-panel p-4 sm:p-5"
        >
          <div className="mb-3 flex items-center justify-between border-b border-rule pb-2">
            <h2 className="text-base font-extrabold tracking-tight text-ink">
              प्रमुख बिंदु
            </h2>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-[17px] font-semibold leading-[1.75] text-ink marker:text-accent md:text-[18px]">
            {highlights.map((point, index) => (
              <li key={`${index}-${point.slice(0, 12)}`}>{point}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="space-y-6 text-[17px] leading-[1.78] md:text-[19px]">
        <PortableText
          value={cleanBody as unknown as Parameters<typeof PortableText>[0]["value"]}
          components={portableTextComponents}
          onMissingComponent={false}
        />
      </div>
    </div>
  );
}
