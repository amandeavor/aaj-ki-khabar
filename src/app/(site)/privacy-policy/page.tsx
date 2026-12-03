import type { Metadata } from "next";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "प्राइवेसी पॉलिसी (Privacy Policy)",
  description:
    "आज की खबर (aajkikhabar.in) की गोपनीयता नीति, कुकीज़ और डेटा सुरक्षा मानक।",
};

export default function PrivacyPolicyPage() {
  return (
    <CompliancePageShell
      title="प्राइवेसी पॉलिसी (गोपनीयता नीति)"
      subtitle="पाठकों की निजता और डेटा सुरक्षा के प्रति हमारी नीति।"
      lastUpdated="2 दिसंबर 2026"
    >
      <p>
        <strong>आज की खबर (aajkikhabar.in)</strong> अपने पाठकों की व्यक्तिगत जानकारी की गोपनीयता का सम्मान करता है। यह नीति बताती है कि जब आप हमारी वेबसाइट का उपयोग करते हैं तो कौन-सा तकनीकी डेटा एकत्र किया जाता है और उसका उपयोग कैसे होता है।
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        1. एकत्र की जाने वाली जानकारी
      </h2>
      <p>
        हम वेबसाइट प्रदर्शन सुधारने, सुरक्षा (DDoS एवं बॉट सुरक्षा) सुनिश्चित करने और पठन रुझानों को समझने के लिए गुमनाम विश्लेषण डेटा (जैसे ब्राउज़र प्रकार, स्क्रीन आकार और विज़िट किए गए पृष्ठ) संसाधित करते हैं। हम बिना स्पष्ट सहमति के कोई व्यक्तिगत पहचान डेटा नहीं बेचते।
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        2. कुकीज़ और तृतीय-पक्ष एम्बेड
      </h2>
      <p>
        हमारे लेखों में YouTube, X या Instagram जैसे तृतीय-पक्ष एम्बेड क्लिक-टू-लोड (Facade) प्रणाली से सुरक्षित हैं, अर्थात जब तक आप स्वयं लोड पर क्लिक नहीं करते, तब तक कोई बाहरी ट्रैकिंग स्क्रिप्ट सक्रिय नहीं होती।
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        3. संपर्क
      </h2>
      <p>
        गोपनीयता से जुड़े किसी भी प्रश्न के लिए{" "}
        <a
          href="mailto:privacy@aajkikhabar.in"
          className="font-semibold underline font-brand"
        >
          privacy@aajkikhabar.in
        </a>{" "}
        पर ईमेल करें।
      </p>
    </CompliancePageShell>
  );
}
