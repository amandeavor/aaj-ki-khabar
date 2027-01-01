import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import { getAuthorBySlug, getSiteSettings } from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";
import { isValidHttpOrRelativeUrl } from "@/lib/urls";

export const revalidate = 300;

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { author } = await getAuthorBySlug(slug, 1);

  if (!author) {
    notFound();
  }

  return {
    title: `${author.name_hi} (${author.name_en}) — लेखक प्रोफ़ाइल`,
    description: author.bio_hi,
    alternates: {
      canonical: `${siteBaseUrl}/author/${author.slug}`,
    },
  };
}

export default async function AuthorPage({
  params,
  searchParams,
}: AuthorPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const siteSettings = await getSiteSettings();
  const { author, results } = await getAuthorBySlug(
    slug,
    page,
    siteSettings.archive_layout.posts_per_page
  );
  if (!author) {
    notFound();
  }

  const authorSameAs = [
    author.social_links?.x,
    author.social_links?.linkedin,
    author.social_links?.facebook,
  ]
    .map((u) => (u || "").trim())
    .filter(Boolean);

  const authorAvatarAbs =
    author.avatar_url && author.avatar_url !== "/images/author-placeholder.svg"
      ? author.avatar_url.startsWith("http")
        ? author.avatar_url
        : `${siteBaseUrl}${author.avatar_url.startsWith("/") ? "" : "/"}${author.avatar_url}`
      : "";

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        mainEntity: {
          "@type": "Person",
          name: author.name_hi,
          alternateName: author.name_en,
          jobTitle: author.designation_hi,
          description: author.bio_hi,
          ...(author.email ? { email: author.email } : {}),
          ...(authorAvatarAbs ? { image: authorAvatarAbs } : {}),
          ...(authorSameAs.length > 0 ? { sameAs: authorSameAs } : {}),
          worksFor: {
            "@type": "Organization",
            name: siteSettings.site_title_hi,
            url: siteBaseUrl,
          },
          url: `${siteBaseUrl}/author/${author.slug}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "होम", item: siteBaseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: author.name_hi,
            item: `${siteBaseUrl}/author/${author.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <main className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="ब्रेडक्रंब" className="meta-mono text-[11px] text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-accent-dark hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>लेखक</li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{author.name_hi}</li>
        </ol>
      </nav>

      {/* Author Profile Header (E-E-A-T) */}
      <section className="flex flex-col items-start gap-6 border-t border-b border-rule-strong bg-surface p-6 sm:flex-row md:p-8">
        <div className="h-24 w-24 shrink-0 overflow-hidden border border-rule-strong bg-panel">
          <NewsImage
            src={author.avatar_url}
            alt={author.name_hi}
            fallbackSrc="/images/author-placeholder.svg"
            width={192}
            height={192}
            sizes="96px"
            className="h-full w-full object-cover grayscale contrast-[1.08]"
          />
        </div>

        <div className="space-y-2.5">
          <span className="meta-mono text-[10px] text-accent-dark" lang="en">
            [ EDITORIAL CORRESPONDENT ]
          </span>
          <h1 className="hindi-matra-safe text-2xl font-extrabold leading-[1.25] text-ink md:text-3xl">
            {author.name_hi}{" "}
            <span className="font-mono text-sm font-normal text-muted">
              ({author.name_en})
            </span>
          </h1>
          <p className="meta-mono text-xs font-bold text-ink">
            {author.designation_hi}
          </p>
          {author.bio_hi ? (
            <p className="max-w-3xl text-sm leading-[1.8] text-muted md:text-base">
              {author.bio_hi}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {author.email ? (
              <a
                href={`mailto:${author.email}`}
                className="rounded-full border border-rule-strong bg-panel px-3 py-1 meta-mono text-[10px] text-ink hover:bg-ink hover:text-surface"
              >
                {author.email}
              </a>
            ) : null}
            {author.social_links?.x && isValidHttpOrRelativeUrl(author.social_links.x) ? (
              <a
                href={author.social_links.x}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-rule-strong bg-panel px-3 py-1 meta-mono text-[10px] text-ink hover:bg-ink hover:text-surface"
              >
                X (TWITTER) ↗
              </a>
            ) : null}
            {author.social_links?.linkedin && isValidHttpOrRelativeUrl(author.social_links.linkedin) ? (
              <a
                href={author.social_links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-rule-strong bg-panel px-3 py-1 meta-mono text-[10px] text-ink hover:bg-ink hover:text-surface"
              >
                LINKEDIN ↗
              </a>
            ) : null}
            {author.social_links?.facebook && isValidHttpOrRelativeUrl(author.social_links.facebook) ? (
              <a
                href={author.social_links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-rule-strong bg-panel px-3 py-1 meta-mono text-[10px] text-ink hover:bg-ink hover:text-surface"
              >
                FACEBOOK ↗
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="section-heading">
          <h2 className="section-title tabular-nums">
            {author.name_hi} द्वारा प्रकाशित समाचार ({results.total})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.items.map((article) => (
            <StandardGridCard key={article.id} article={article} />
          ))}
        </div>

        {results.totalPages > 1 ? (
          <nav
            aria-label="पृष्ठ नेविगेशन"
            className="flex flex-wrap items-center justify-center gap-2 border-t border-rule pt-6"
          >
            {Array.from({ length: results.totalPages }, (_, idx) => idx + 1).map(
              (p) => (
                <Link
                  key={p}
                  href={
                    p === 1
                      ? `/author/${author.slug}`
                      : `/author/${author.slug}?page=${p}`
                  }
                  aria-current={p === results.page ? "page" : undefined}
                  className={`border px-3.5 py-2 meta-mono text-[11px] tabular-nums ${
                    p === results.page
                      ? "border-ink bg-ink text-surface dark:border-accent dark:bg-accent dark:text-[#FAF8F3]"
                      : "border-rule bg-surface text-ink hover:border-rule-strong"
                  }`}
                >
                  {String(p).padStart(2, "0")}
                </Link>
              )
            )}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
