import type { Metadata } from "next";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getSiteSettings } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "शिकायत निवारण अधिकारी (Grievance Officer — IT Rules 2021)",
  description:
    "सूचना प्रौद्योगिकी (मध्यवर्ती दिशानिर्देश और डिजिटल मीडिया आचार संहिता) नियम, 2021 के अंतर्गत शिकायत अधिकारी विवरण।",
};

export default async function GrievanceOfficerPage() {
  const siteSettings = await getSiteSettings();
  const officerEmail =
    siteSettings.grievance_officer_email || siteSettings.contact_email;

  return (
    <CompliancePageShell
      title="शिकायत निवारण अधिकारी (Grievance Redressal Officer)"
      subtitle="भारत सरकार के सूचना प्रौद्योगिकी (मध्यवर्ती दिशानिर्देश और डिजिटल मीडिया आचार संहिता) नियम, 2021 के अनुपालन में।"
      lastUpdated="7 दिसंबर 2026"
    >
      <p>
        यदि किसी पाठक को <strong>{siteSettings.site_title_hi}</strong> पर प्रकाशित किसी समाचार या सामग्री से संबंधित शिकायत है, तो वे हमारे शिकायत निवारण अधिकारी से संपर्क कर सकते हैं।
      </p>

      <section className="space-y-2 rounded-xl border border-rule bg-panel p-4">
        <h2 className="text-lg font-bold text-ink">शिकायत निवारण विवरण</h2>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-muted">नामित अधिकारी:</dt>
            <dd className="font-bold text-ink">
              {siteSettings.grievance_officer_name || "संपादकीय अनुपालन डेस्क"}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-muted">प्रकाशन:</dt>
            <dd className="text-ink">{siteSettings.site_title_hi}</dd>
          </div>
          {officerEmail ? (
            <div>
              <dt className="font-semibold text-muted">ईमेल:</dt>
              <dd className="font-brand font-semibold text-ink">
                <a href={`mailto:${officerEmail}`} className="underline hover:text-accent-dark">
                  {officerEmail}
                </a>
              </dd>
            </div>
          ) : null}
          {siteSettings.contact_phone ? (
            <div>
              <dt className="font-semibold text-muted">फ़ोन:</dt>
              <dd>
                <a
                  href={`tel:${siteSettings.contact_phone.replace(/[^+\d]/g, "")}`}
                  className="font-brand font-semibold text-accent-dark tabular-nums hover:underline"
                >
                  {siteSettings.contact_phone}
                </a>
              </dd>
            </div>
          ) : null}
          {siteSettings.office_address ? (
            <div className="sm:col-span-2">
              <dt className="font-semibold text-muted">पता:</dt>
              <dd className="text-ink">{siteSettings.office_address}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <h2 className="pt-2 text-xl font-bold text-ink">
        शिकायत निवारण समय-सीमा (IT Rules 2021)
      </h2>
      <ul className="list-disc space-y-1.5 pl-6">
        <li>शिकायत प्राप्त होने के <strong>24 घंटे</strong> के भीतर पावती (Acknowledgement) प्रदान की जाएगी।</li>
        <li>शिकायत का समाधान <strong>15 दिनों</strong> के भीतर सूचित किया जाएगा।</li>
        <li>शिकायत के साथ संबंधित लेख का URL, प्रकाशन तिथि और स्पष्ट विवरण साझा करें।</li>
      </ul>
    </CompliancePageShell>
  );
}
