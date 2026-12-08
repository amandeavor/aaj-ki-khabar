import type { Metadata } from "next";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getCmsPageBySlug, getSiteSettings } from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "नियम व शर्तें (Terms & Conditions)",
  description: "पोर्टल के उपयोग की शर्तें और कॉपीराइट नियम।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("terms").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function TermsPage() {
  const [siteSettings, cmsPage] = await Promise.all([
    getSiteSettings(),
    getCmsPageBySlug("terms"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  return (
    <CompliancePageShell
      title="नियम व शर्तें (Terms of Use)"
      subtitle="समाचार पोर्टल के उपयोग और सामग्री कॉपीराइट से जुड़े नियम।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        <strong>{siteSettings.site_title_hi}</strong> का उपयोग करके आप निम्नलिखित नियमों और शर्तों से सहमत होते हैं:
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">1. बौद्धिक संपदा व कॉपीराइट</h2>
      <p>
        इस वेबसाइट पर प्रकाशित सभी समाचार, विशेष रिपोर्ट और संपादकीय लेख {siteSettings.site_title_hi} की सामग्री हैं। बिना अनुमति व्यावसायिक पुनरुत्पादन या स्वचालित स्क्रैपिंग प्रतिबंधित है।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">2. सटीकता व अस्वीकरण</h2>
      <p>
        संपादकीय टीम सटीक जानकारी प्रदान करने का हर संभव प्रयास करती है। वित्तीय, कानूनी या स्वास्थ्य विषयों पर पाठकों को विशेषज्ञ परामर्श की सलाह दी जाती है।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">3. क्षेत्राधिकार</h2>
      <p>इन शर्तों से संबंधित कोई भी विवाद भारतीय कानूनों के अधीन होगा।</p>
    </CompliancePageShell>
  );
}
