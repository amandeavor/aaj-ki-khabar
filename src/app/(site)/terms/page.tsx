import type { Metadata } from "next";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "नियम व शर्तें (Terms & Conditions)",
  description: "आज की खबर (aajkikhabar.in) के उपयोग की शर्तें और कॉपीराइट नियम।",
};

export default function TermsPage() {
  return (
    <CompliancePageShell
      title="नियम व शर्तें (Terms of Use)"
      subtitle="आज की खबर पोर्टल के उपयोग और सामग्री कॉपीराइट से जुड़े नियम।"
      lastUpdated="2 दिसंबर 2026"
    >
      <p>
        <strong>आज की खबर (aajkikhabar.in)</strong> का उपयोग करके आप निम्नलिखित नियमों और शर्तों से सहमत होते हैं:
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        1. बौद्धिक संपदा व कॉपीराइट
      </h2>
      <p>
        इस वेबसाइट पर प्रकाशित सभी हिंदी समाचार, विशेष रिपोर्ट, वीडियो, ग्राफ़िक्स और संपादकीय लेख Aaj Ki Khabar Digital Media Pvt. Ltd. की बौद्धिक संपदा हैं। पूर्व लिखित अनुमति के बिना व्यावसायिक पुनरुत्पादन या स्वचालित स्क्रैपिंग प्रतिबंधित है।
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        2. सटीकता व अस्वीकरण
      </h2>
      <p>
        संपादकीय टीम सटीक जानकारी प्रदान करने का हर संभव प्रयास करती है। वित्तीय, कानूनी या स्वास्थ्य विषयों पर पाठकों को विशेषज्ञ परामर्श की सलाह दी जाती है।
      </p>
      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        3. क्षेत्राधिकार
      </h2>
      <p>
        इन शर्तों से संबंधित कोई भी विवाद भारतीय कानूनों और नई दिल्ली न्यायालय के क्षेत्राधिकार के अधीन होगा।
      </p>
    </CompliancePageShell>
  );
}
