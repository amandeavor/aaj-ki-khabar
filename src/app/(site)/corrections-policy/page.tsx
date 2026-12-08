import type { Metadata } from "next";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { CmsPageView } from "@/components/layout/CmsPageView";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getCmsPageBySlug, getSiteSettings } from "@/lib/cms/repository";

const FALLBACK_META: Metadata = {
  title: "सुधार नीति (Corrections Policy)",
  description: "प्रकाशित तथ्यात्मक त्रुटियों की रिपोर्ट करने और पारदर्शी सुधार की प्रक्रिया।",
};

export async function generateMetadata(): Promise<Metadata> {
  const cmsPage = await getCmsPageBySlug("corrections-policy").catch(() => null);
  if (!cmsPage) return FALLBACK_META;
  return {
    title: stegaClean(cmsPage.seo_title || cmsPage.title_hi),
    description: stegaClean(cmsPage.seo_description || cmsPage.subtitle_hi),
  };
}

export default async function CorrectionsPolicyPage() {
  const [siteSettings, cmsPage] = await Promise.all([
    getSiteSettings(),
    getCmsPageBySlug("corrections-policy"),
  ]);

  if (cmsPage) {
    return <CmsPageView page={cmsPage} />;
  }

  return (
    <CompliancePageShell
      title="सुधार नीति (Corrections Policy)"
      subtitle="सटीकता के प्रति हमारी प्रतिबद्धता और त्रुटि सुधार की पारदर्शी प्रक्रिया।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        यदि किसी समाचार में कोई तथ्यात्मक, नाम, पद, आंकड़ा या संदर्भ त्रुटि पाई जाती है, तो हमारी संपादकीय टीम उसे शीघ्र और पारदर्शी रूप से सुधारने के लिए प्रतिबद्ध है।
      </p>

      <h2 className="pt-2 text-xl font-bold text-ink">सुधार के प्रकार</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>तथ्यात्मक सुधार:</strong> महत्वपूर्ण तथ्य, तिथि या उद्धरण में त्रुटि पाए जाने पर लेख को अद्यतन टाइमस्टैम्प (IST) के साथ सुधारा जाता है।
        </li>
        <li>
          <strong>स्पष्टीकरण:</strong> यदि किसी समाचार का कोई वाक्य अस्पष्ट प्रतीत होता है, तो संदर्भ जोड़कर उसे स्पष्ट किया जाता है।
        </li>
      </ul>

      <h2 className="pt-2 text-xl font-bold text-ink">त्रुटि की सूचना कैसे दें</h2>
      <p>
        पाठक किसी भी त्रुटि की सूचना संबंधित लेख के URL और प्रमाण के साथ{" "}
        {siteSettings.contact_email ? (
          <>
            <a
              href={`mailto:${stegaClean(siteSettings.contact_email)}`}
              className="font-mono font-semibold underline"
            >
              {siteSettings.contact_email}
            </a>{" "}
            पर अथवा{" "}
          </>
        ) : null}
        <Link href="/grievance-officer" className="font-semibold underline">
          शिकायत अधिकारी पृष्ठ
        </Link>{" "}
        के माध्यम से साझा कर सकते हैं।
      </p>
    </CompliancePageShell>
  );
}
