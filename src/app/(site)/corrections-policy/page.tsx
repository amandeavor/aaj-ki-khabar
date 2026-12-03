import type { Metadata } from "next";
import Link from "next/link";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "सुधार नीति (Corrections Policy)",
  description:
    "आज की खबर पर प्रकाशित तथ्यात्मक त्रुटियों की रिपोर्ट करने और पारदर्शी सुधार की प्रक्रिया।",
};

export default function CorrectionsPolicyPage() {
  return (
    <CompliancePageShell
      title="सुधार नीति (Corrections Policy)"
      subtitle="सटीकता के प्रति हमारी प्रतिबद्धता और त्रुटि सुधार की पारदर्शी प्रक्रिया।"
      lastUpdated="2 दिसंबर 2026"
    >
      <p>
        यद्यपि हमारी संपादकीय टीम प्रत्येक तथ्य की गहन जांच करती है, फिर भी मानवीय या तकनीकी कारणों से यदि किसी समाचार में कोई तथ्यात्मक, नाम, पद, आंकड़ा या संदर्भ त्रुटि पाई जाती है, तो हम उसे शीघ्र और पारदर्शी रूप से सुधारने के लिए प्रतिबद्ध हैं।
      </p>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        सुधार के प्रकार
      </h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>तथ्यात्मक सुधार:</strong> महत्वपूर्ण तथ्य, तिथि या उद्धरण में त्रुटि पाए जाने पर लेख के अपडेटेड टाइमस्टैम्प (IST) के साथ स्पष्ट सुधार नोट जोड़ा जाता है।
        </li>
        <li>
          <strong>स्पष्टीकरण:</strong> यदि किसी समाचार का कोई वाक्य अस्पष्ट प्रतीत होता है, तो संदर्भ जोड़कर उसे स्पष्ट किया जाता है।
        </li>
        <li>
          <strong>ब्रेकिंग न्यूज़ अपडेट:</strong> विकसित हो रही खबरों (Live Blog) में नए आधिकारिक तथ्य आने पर पुराने अनुमानों को स्पष्ट रूप से अद्यतन किया जाता है।
        </li>
      </ul>

      <h2 className="text-xl font-bold text-neutral-950 pt-2">
        त्रुटि की सूचना कैसे दें
      </h2>
      <p>
        पाठक किसी भी त्रुटि की सूचना लेख के URL और प्रमाण के साथ{" "}
        <a
          href="mailto:corrections@aajkikhabar.in"
          className="font-semibold underline font-brand"
        >
          corrections@aajkikhabar.in
        </a>{" "}
        पर भेज सकते हैं अथवा{" "}
        <Link href="/grievance-officer" className="font-semibold underline">
          शिकायत अधिकारी पृष्ठ
        </Link>{" "}
        के माध्यम से संपर्क कर सकते हैं।
      </p>
    </CompliancePageShell>
  );
}
