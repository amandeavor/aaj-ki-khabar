import type { Metadata } from "next";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { SITE_CONFIG } from "@/config/site";
import { getCmsPageBySlug, getSiteSettings } from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "संपर्क करें (Contact Us)",
  description: "संपादकीय डेस्क और समाचार सुझाव संपर्क विवरण।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("contact").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function ContactPage() {
  const [siteSettings, cmsPage] = await Promise.all([
    getSiteSettings(),
    getCmsPageBySlug("contact"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  const contactEmail = siteSettings.contact_email || SITE_CONFIG.editorial.email;
  const contactPhone = siteSettings.contact_phone || SITE_CONFIG.editorial.phone;
  const officeAddress =
    siteSettings.office_address || SITE_CONFIG.editorial.officeAddress;

  return (
    <CompliancePageShell
      title="संपर्क करें (Contact Us)"
      subtitle="समाचार सुझाव, सुधार अनुरोध और संपादकीय पूछताछ के लिए संपर्क विवरण।"
      lastUpdated="7 दिसंबर 2026"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4">
          <h2 className="text-lg font-bold text-ink">संपादकीय डेस्क</h2>
          {contactEmail ? (
            <p className="font-brand text-sm font-semibold text-ink">
              <a
                href={`mailto:${stegaClean(contactEmail)}`}
                className="underline hover:text-accent-dark"
              >
                {contactEmail}
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted">
              संपादकीय ईमेल विवरण शीघ्र ही अद्यतन किया जाएगा।
            </p>
          )}
        </div>

        <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4">
          <h2 className="text-lg font-bold text-ink">फ़ोन संपर्क</h2>
          {contactPhone ? (
            <p className="font-brand text-sm font-semibold text-ink">
              <a
                href={`tel:${stegaClean(contactPhone).replace(/[^+\d]/g, "")}`}
                className="underline tabular-nums hover:text-accent-dark"
              >
                {contactPhone}
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted">
              फ़ोन संपर्क विवरण शीघ्र ही अद्यतन किया जाएगा।
            </p>
          )}
        </div>

        {officeAddress ? (
          <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4 sm:col-span-2">
            <h2 className="text-lg font-bold text-ink">कार्यालय पता</h2>
            <p className="text-sm text-muted">{officeAddress}</p>
          </div>
        ) : null}

        <div className="rounded-xl border border-rule bg-surface p-4 text-xs text-muted sm:col-span-2">
          आचार संहिता या सामग्री से संबंधित शिकायत के लिए{" "}
          <Link href="/grievance-officer" className="font-semibold text-accent-dark underline">
            शिकायत निवारण अधिकारी पृष्ठ
          </Link>{" "}
          पर जाएं।
        </div>
      </div>
    </CompliancePageShell>
  );
}
