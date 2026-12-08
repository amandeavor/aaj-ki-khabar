import type { Metadata } from "next";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import {
  getAllAuthors,
  getCmsPageBySlug,
  getSiteSettings,
} from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "हमारे बारे में (About Us)",
  description: "ताज़ा समाचार की संपादकीय दृष्टि और पत्रकारिता सिद्धांत।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("about").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function AboutPage() {
  const [authors, siteSettings, cmsPage] = await Promise.all([
    getAllAuthors(),
    getSiteSettings(),
    getCmsPageBySlug("about"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  return (
    <CompliancePageShell
      title={`हमारे बारे में — ${siteSettings.site_title_hi}`}
      subtitle="निष्पक्ष, तथ्यपरक और जनहितैषी हिंदी डिजिटल पत्रकारिता के लिए समर्पित समाचार मंच।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        <strong>
          {siteSettings.site_title_hi} ({siteSettings.site_tagline_en})
        </strong>{" "}
        एक स्वतंत्र हिंदी डिजिटल समाचार मंच है।{" "}
        {siteSettings.footer_about_hi}
      </p>

      <h2 className="border-t border-rule pt-4 text-xl font-extrabold text-ink">
        हमारी पत्रकारिता के मूल सिद्धांत
      </h2>
      <ul className="list-disc space-y-2 pl-6 marker:text-accent">
        <li>तथ्यों की पुष्टि के बिना कोई भी समाचार प्रकाशित न करना।</li>
        <li>सनसनी की जगह संदर्भ, तथ्य और ग्राउंड रिपोर्टिंग को प्राथमिकता देना।</li>
        <li>स्पष्ट लेखक परिचय, स्रोत पारदर्शिता और समयबद्ध सुधार नीति का पालन।</li>
      </ul>

      {authors.length > 0 ? (
        <>
          <h2 className="border-t border-rule pt-4 text-xl font-extrabold text-ink">
            संपादकीय टीम
          </h2>
          <div className="grid grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-2">
            {authors.map((author, idx) => (
              <div key={author.id} className="bg-panel p-4">
                <span className="meta-mono text-[10px] text-accent-dark">
                  [{String(idx + 1).padStart(2, "0")}]
                </span>
                <Link
                  href={`/author/${stegaClean(author.slug)}`}
                  className="mt-1 block font-bold text-ink hover:text-accent-dark hover:underline"
                >
                  {author.name_hi}
                </Link>
                {author.designation_hi ? (
                  <p className="meta-mono text-[10px] text-muted">
                    {author.designation_hi}
                  </p>
                ) : null}
                {author.bio_hi ? (
                  <p className="mt-2 text-xs leading-[1.7] text-muted">
                    {author.bio_hi}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </>
      ) : null}
    </CompliancePageShell>
  );
}
