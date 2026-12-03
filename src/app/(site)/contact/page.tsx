import type { Metadata } from "next";
import Link from "next/link";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "संपर्क करें (Contact Us)",
  description:
    "आज की खबर (aajkikhabar.in) संपादकीय डेस्क, विज्ञापन विभाग और शिकायत निवारण संपर्क विवरण।",
};

export default function ContactPage() {
  return (
    <CompliancePageShell
      title="संपर्क करें (Contact Us)"
      subtitle="समाचार सुझाव, प्रेस विज्ञप्ति, सुधार अनुरोध और व्यावसायिक पूछताछ के लिए संपर्क माध्यम।"
      lastUpdated="2 दिसंबर 2026"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-rule bg-panel p-4 space-y-1">
          <h2 className="text-lg font-bold text-ink">संपादकीय डेस्क</h2>
          <p className="text-sm text-muted">
            प्रेस विज्ञप्ति, समाचार सुझाव और क्षेत्रीय रिपोर्टिंग के लिए:
          </p>
          <p className="font-brand text-sm font-semibold text-ink">
            editorial@aajkikhabar.in
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-panel p-4 space-y-1">
          <h2 className="text-lg font-bold text-ink">विज्ञापन एवं साझेदारी</h2>
          <p className="text-sm text-muted">
            ब्रांड कैंपेन और डिजिटल विज्ञापन पूछताछ के लिए:
          </p>
          <p className="font-brand text-sm font-semibold text-ink">
            ads@aajkikhabar.in
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-panel p-4 space-y-1 sm:col-span-2">
          <h2 className="text-lg font-bold text-ink">फ़ोन संपर्क एवं कार्यालय पता</h2>
          <p className="text-sm text-muted">
            न्यूज़ डेस्क व व्यावसायिक संपर्क नंबर:{" "}
            <a
              href="tel:+919412511844"
              className="font-brand font-semibold text-accent tabular-nums hover:underline"
            >
              +91 94125 11844
            </a>
          </p>
          <p className="text-sm text-muted">
            Aaj Ki Khabar Digital Media Pvt. Ltd., तृतीय तल, मीडिया कॉम्प्लेक्स, बाराखंभा रोड, नई दिल्ली — 110001, भारत
          </p>
          <p className="text-xs text-muted pt-1">
            आचार संहिता संबंधी शिकायत के लिए कृपया{" "}
            <Link href="/grievance-officer" className="font-semibold text-accent underline">
              शिकायत निवारण अधिकारी पृष्ठ
            </Link>{" "}
            पर जाएं।
          </p>
        </div>
      </div>
    </CompliancePageShell>
  );
}
