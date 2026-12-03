import type { Metadata } from "next";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";

export const metadata: Metadata = {
  title: "शिकायत निवारण अधिकारी (Grievance Officer — IT Rules 2021)",
  description:
    "सूचना प्रौद्योगिकी (मध्यवर्ती दिशानिर्देश और डिजिटल मीडिया आचार संहिता) नियम, 2021 के अंतर्गत शिकायत अधिकारी विवरण।",
};

export default function GrievanceOfficerPage() {
  return (
    <CompliancePageShell
      title="शिकायत निवारण अधिकारी (Grievance Redressal Officer)"
      subtitle="भारत सरकार के सूचना प्रौद्योगिकी (मध्यवर्ती दिशानिर्देश और डिजिटल मीडिया आचार संहिता) नियम, 2021 के अनुपालन में जारी विवरण।"
      lastUpdated="2 दिसंबर 2026"
    >
      <p>
        यदि किसी पाठक या संबंधित पक्ष को <strong>आज की खबर (aajkikhabar.in)</strong> पर प्रकाशित किसी समाचार, वीडियो या संपादकीय सामग्री से संबंधित आचार संहिता (Code of Ethics) के उल्लंघन की शिकायत है, तो वे हमारे नामित शिकायत निवारण अधिकारी से संपर्क कर सकते हैं।
      </p>

      <section className="rounded-xl border border-rule-strong bg-panel p-4 space-y-2">
        <h2 className="text-lg font-bold text-ink">
          शिकायत निवारण अधिकारी का विवरण
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="font-semibold text-muted">नाम:</dt>
            <dd className="font-bold text-ink">श्री राकेश कुमार त्रिपाठी</dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">पद:</dt>
            <dd className="font-bold text-ink">
              नामित शिकायत निवारण अधिकारी (Grievance Officer)
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">संस्थान:</dt>
            <dd className="text-ink">Aaj Ki Khabar Digital Media Pvt. Ltd.</dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">ईमेल:</dt>
            <dd className="font-brand font-semibold text-ink">
              grievance@aajkikhabar.in
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">फ़ोन:</dt>
            <dd>
              <a
                href="tel:+919412511844"
                className="font-brand font-semibold text-accent tabular-nums hover:underline"
              >
                +91 94125 11844
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">पता:</dt>
            <dd className="text-ink">
              तृतीय तल, मीडिया कॉम्प्लेक्स, बाराखंभा रोड, नई दिल्ली — 110001, भारत
            </dd>
          </div>
        </dl>
      </section>

      <h2 className="text-xl font-bold text-ink pt-2">
        शिकायत निवारण समय-सीमा (IT Rules 2021 के अनुसार)
      </h2>
      <ul className="list-disc pl-6 space-y-1.5">
        <li>शिकायत प्राप्त होने के <strong>24 घंटे</strong> के भीतर पावती (Acknowledgement) प्रदान की जाएगी।</li>
        <li>शिकायत का समाधान और निर्णय <strong>15 दिनों</strong> के भीतर शिकायतकर्ता को लिखित रूप से सूचित किया जाएगा।</li>
        <li>शिकायत दर्ज करते समय कृपया संबंधित लेख का पूरा URL, प्रकाशन तिथि और आपत्ति का स्पष्ट विवरण अवश्य साझा करें।</li>
      </ul>
    </CompliancePageShell>
  );
}
