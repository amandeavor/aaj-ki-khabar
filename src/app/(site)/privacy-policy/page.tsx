import type { Metadata } from "next";
import Link from "next/link";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getSiteSettings } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "प्राइवेसी पॉलिसी (Privacy Policy)",
  description: "पाठकों की निजता, कुकीज़ और डेटा सुरक्षा नीति।",
};

export default async function PrivacyPolicyPage() {
  const siteSettings = await getSiteSettings();

  return (
    <CompliancePageShell
      title="प्राइवेसी पॉलिसी (गोपनीयता नीति)"
      subtitle="पाठकों की निजता और डेटा सुरक्षा के प्रति हमारी नीति।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        <strong>{siteSettings.site_title_hi}</strong> अपने पाठकों की व्यक्तिगत जानकारी की गोपनीयता का सम्मान करता है।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">1. एकत्र की जाने वाली जानकारी</h2>
      <p>
        हम वेबसाइट प्रदर्शन और सुरक्षा सुनिश्चित करने के लिए केवल आवश्यक तकनीकी लॉग संसाधित करते हैं। हम कोई व्यक्तिगत पहचान डेटा नहीं बेचते।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">2. तृतीय-पक्ष एम्बेड</h2>
      <p>
        हमारे लेखों में YouTube, X या Instagram जैसे तृतीय-पक्ष एम्बेड क्लिक-टू-लोड प्रणाली का उपयोग करते हैं — जब तक आप क्लिक नहीं करते, बाहरी स्क्रिप्ट लोड नहीं होती।
      </p>
      <h2 className="pt-2 text-xl font-bold text-ink">3. संपर्क</h2>
      <p>
        गोपनीयता से जुड़े किसी भी प्रश्न के लिए{" "}
        {siteSettings.contact_email ? (
          <a
            href={`mailto:${siteSettings.contact_email}`}
            className="font-mono font-semibold underline"
          >
            {siteSettings.contact_email}
          </a>
        ) : (
          <Link href="/contact" className="font-semibold underline">
            संपर्क पृष्ठ
          </Link>
        )}{" "}
        के माध्यम से संपर्क करें।
      </p>
    </CompliancePageShell>
  );
}
