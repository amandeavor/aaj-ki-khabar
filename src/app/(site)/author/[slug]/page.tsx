import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StandardGridCard } from "@/components/ui/ArticleCard";
import { NewsImage } from "@/components/ui/NewsImage";
import { getAuthorBySlug } from "@/lib/cms/repository";
import { siteBaseUrl } from "@/lib/sanity/env";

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
    return { title: "लेखक प्रोफ़ाइल नहीं मिली" };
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

  const { author, results } = await getAuthorBySlug(slug, page, 6);
  if (!author) {
    notFound();
  }

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: author.name_hi,
      alternateName: author.name_en,
      jobTitle: author.designation_hi,
      description: author.bio_hi,
      email: author.email,
      url: `${siteBaseUrl}/author/${author.slug}`,
    },
  };

  return (
    <main className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />

      <nav aria-label="ब्रेडक्रंब" className="text-xs text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="font-semibold hover:text-accent hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>लेखक</li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-ink">{author.name_hi}</li>
        </ol>
      </nav>

      {/* Author Profile Header (E-E-A-T) */}
      <section className="rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-6 flex flex-col sm:flex-row gap-5 items-start shadow-xs">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-rule bg-panel">
          <NewsImage
            src={author.avatar_url}
            alt={author.name_hi}
            fallbackSrc="/images/author-placeholder.svg"
            width={192}
            height={192}
            sizes="96px"
          />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold leading-[1.35] text-ink">
            {author.name_hi}{" "}
            <span className="font-brand text-base font-normal text-muted">
              ({author.name_en})
            </span>
          </h1>
          <p className="text-sm font-semibold text-accent">
            {author.designation_hi}
          </p>
          <p className="text-sm md:text-base leading-[1.8] text-muted max-w-3xl">
            {author.bio_hi}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-semibold">
            <a
              href={`mailto:${author.email}`}
              className="rounded-full border border-rule bg-panel px-3 py-1 font-brand text-muted hover:border-rule-strong"
            >
              {author.email}
            </a>
            {author.social_links?.x ? (
              <a
                href={author.social_links.x}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-rule bg-panel px-3 py-1 font-brand text-muted hover:border-rule-strong"
              >
                X (Twitter)
              </a>
            ) : null}
            {author.social_links?.linkedin ? (
              <a
                href={author.social_links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-rule bg-panel px-3 py-1 font-brand text-muted hover:border-rule-strong"
              >
                LinkedIn
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-t-2 border-ink pt-3">
          <span className="inline-block h-5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          <h2 className="text-xl font-bold text-ink tabular-nums">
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
            className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-rule bg-surface p-3.5"
          >
            {Array.from({ length: results.totalPages }, (_, idx) => idx + 1).map(
              (p) => (
                <a
                  key={p}
                  href={
                    p === 1
                      ? `/author/${author.slug}`
                      : `/author/${author.slug}?page=${p}`
                  }
                  aria-current={p === results.page ? "page" : undefined}
                  className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold tabular-nums ${
                    p === results.page
                      ? "border-charcoal bg-charcoal text-white dark:border-accent dark:bg-accent dark:text-canvas"
                      : "border-rule bg-panel text-ink hover:border-accent hover:text-accent"
                  }`}
                >
                  {p}
                </a>
              )
            )}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
