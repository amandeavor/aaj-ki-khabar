import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { formatISTDateOnly } from "@/lib/hindi";
import { isValidHttpOrRelativeUrl } from "@/lib/urls";
import type { CmsPage } from "@/types/cms";

const pagePortableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => (
      <h2 className="border-t border-rule pt-4 text-xl font-extrabold text-ink">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="pt-2 text-lg font-bold text-ink">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="rounded-xl border border-rule bg-panel px-5 py-4 text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc space-y-2 pl-6 marker:text-accent">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal space-y-2 pl-6">{children}</ol>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? stegaClean(value.href) : "";
      if (!isValidHttpOrRelativeUrl(href)) {
        return <span>{children}</span>;
      }
      const isExternal = href.startsWith("http://") || href.startsWith("https://");
      if (!isExternal && href.startsWith("/")) {
        return (
          <Link href={href} className="font-semibold text-accent-dark underline">
            {children}
          </Link>
        );
      }
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="font-semibold text-accent-dark underline"
        >
          {children}
        </a>
      );
    },
  },
};

export function CmsPageView({ page }: { page: CmsPage }) {
  const lastUpdated =
    page.last_updated_label?.trim() ||
    formatISTDateOnly(page.updated_at) ||
    "7 दिसंबर 2026";

  return (
    <CompliancePageShell
      title={page.title_hi}
      subtitle={page.subtitle_hi}
      lastUpdated={lastUpdated}
    >
      <PortableText
        value={page.body as unknown as Parameters<typeof PortableText>[0]["value"]}
        components={pagePortableTextComponents}
        onMissingComponent={false}
      />
    </CompliancePageShell>
  );
}
