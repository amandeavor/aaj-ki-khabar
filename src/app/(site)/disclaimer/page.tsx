import type { Metadata } from "next";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { SITE_CONFIG } from "@/config/site";
import { getCmsPageBySlug, getSiteSettings } from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "अस्वीकरण (Disclaimer)",
  description:
    "ताज़ा समाचार पर प्रकाशित समाचार, विश्लेषण, तृतीय-पक्ष लिंक और विज्ञापन संबंधी अस्वीकरण।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("disclaimer").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function DisclaimerPage() {
  const [siteSettings, cmsPage] = await Promise.all([
    getSiteSettings(),
    getCmsPageBySlug("disclaimer"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  const contactEmail = siteSettings.contact_email || SITE_CONFIG.editorial.email;

  return (
    <CompliancePageShell
      title="अस्वीकरण (Disclaimer)"
      subtitle="समाचार सामग्री, बाहरी लिंक, वित्तीय/कानूनी जानकारी और विज्ञापन संबंधी महत्वपूर्ण सूचना।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        <strong>
          {siteSettings.site_title_hi} ({siteSettings.site_tagline_en})
        </strong>{" "}
        पर प्रकाशित सभी समाचार, विश्लेषण और सूचनाएं सद्भावपूर्वक और सामान्य जानकारी के उद्देश्य से प्रस्तुत की जाती हैं।
      </p>

      <h2 className="pt-2 text-xl font-bold text-ink">1. तथ्यों की सटीकता</h2>
      <p>
        हमारी संपादकीय टीम प्रत्येक रिपोर्ट के प्रकाशन से पूर्व स्रोतों की जांच करती है, लेकिन किसी भी अप्रत्याशित परिवर्तन या मानवीय त्रुटि के लिए पाठक{" "}
        <Link href="/corrections-policy" className="font-semibold underline">
          सुधार नीति
        </Link>{" "}
        के अंतर्गत हमें सूचित कर सकते हैं।
      </p>

      <h2 className="pt-2 text-xl font-bold text-ink">2. पेशेवर परामर्श नहीं</h2>
      <p>
        बाज़ार, निवेश, कर, स्वास्थ्य या कानूनी विषयों पर प्रकाशित लेख किसी भी प्रकार की व्यक्तिगत वित्तीय, चिकित्सा या कानूनी सलाह का विकल्प नहीं हैं। किसी भी निर्णय से पूर्व प्रमाणित विशेषज्ञ से परामर्श अवश्य लें।
      </p>

      <h2 className="pt-2 text-xl font-bold text-ink">3. बाहरी लिंक एवं विज्ञापन</h2>
      <p>
        वेबसाइट पर तृतीय-पक्ष वेबसाइटों के लिंक, सोशल मीडिया एम्बेड या विज्ञापन (जैसे Google AdSense) प्रदर्शित हो सकते हैं। उन बाहरी प्लेटफ़ॉर्म की सामग्री या गोपनीयता नीतियों के लिए{" "}
        {siteSettings.site_title_hi} उत्तरदायी नहीं है।
      </p>

      <h2 className="pt-2 text-xl font-bold text-ink">4. संपर्क</h2>
      <p>
        किसी भी स्पष्टीकरण के लिए{" "}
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
        पर संपर्क करें।
      </p>
    </CompliancePageShell>
  );
}
