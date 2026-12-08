import type { Metadata } from "next";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { SITE_CONFIG } from "@/config/site";
import { getCmsPageBySlug, getSiteSettings } from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "प्राइवेसी पॉलिसी (Privacy Policy)",
  description: "पाठकों की निजता, कुकीज़ और डेटा सुरक्षा नीति।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("privacy-policy").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function PrivacyPolicyPage() {
  const [siteSettings, cmsPage] = await Promise.all([
    getSiteSettings(),
    getCmsPageBySlug("privacy-policy"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  const contactEmail = siteSettings.contact_email || SITE_CONFIG.editorial.email;

  return (
    <CompliancePageShell
      title="प्राइवेसी पॉलिसी (गोपनीयता नीति)"
      subtitle="भारत के डिजिटल पर्सनल डेटा प्रोटेक्शन (DPDP) अधिनियम, कुकीज़ और Google AdSense नीतियों के अनुरूप गोपनीयता नीति।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        <strong>{siteSettings.site_title_hi}</strong> अपने पाठकों की व्यक्तिगत जानकारी की गोपनीयता का सम्मान करता है और भारत के Digital Personal Data Protection (DPDP) अधिनियम के सिद्धांतों का पालन करता है।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">1. एकत्र की जाने वाली जानकारी व एनालिटिक्स</h2>
      <p>
        हम वेबसाइट प्रदर्शन, सुरक्षा और ट्रैफ़िक विश्लेषण (जैसे Google Analytics 4) के लिए आवश्यक तकनीकी लॉग और गुमनाम ब्राउज़र संकेत संसाधित करते हैं। हम कोई व्यक्तिगत पहचान डेटा नहीं बेचते।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">2. विज्ञापन व कुकीज़ (Google AdSense)</h2>
      <p>
        Google सहित तृतीय-पक्ष विक्रेता आपकी पिछली वेबसाइट विज़िट के आधार पर विज्ञापन दिखाने के लिए कुकीज़ का उपयोग कर सकते हैं। उपयोगकर्ता Google Ads Settings पर जाकर पर्सनलाइज़्ड विज्ञापन बंद (Opt-out) कर सकते हैं।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">3. तृतीय-पक्ष एम्बेड</h2>
      <p>
        हमारे लेखों में YouTube, X या Instagram जैसे तृतीय-पक्ष एम्बेड क्लिक-टू-लोड प्रणाली का उपयोग करते हैं — जब तक आप क्लिक नहीं करते, बाहरी स्क्रिप्ट लोड नहीं होती।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">4. डेटा अधिकार एवं संपर्क</h2>
      <p>
        गोपनीयता या डेटा अनुरोध से जुड़े किसी भी प्रश्न के लिए{" "}
        {contactEmail ? (
          <a
            href={`mailto:${stegaClean(contactEmail)}`}
            className="font-mono font-semibold underline"
          >
            {contactEmail}
          </a>
        ) : (
          <Link href="/contact" className="font-semibold underline">
            संपर्क पृष्ठ
          </Link>
        )}{" "}
        अथवा{" "}
        <Link href="/grievance-officer" className="font-semibold underline">
          शिकायत निवारण अधिकारी
        </Link>{" "}
        के माध्यम से संपर्क करें।
      </p>
    </CompliancePageShell>
  );
}
