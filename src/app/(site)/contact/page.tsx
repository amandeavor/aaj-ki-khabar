import type { Metadata } from "next";
import Link from "next/link";
import { CompliancePageShell } from "@/components/layout/CompliancePageShell";
import { getSiteSettings } from "@/lib/cms/repository";

export const metadata: Metadata = {
  title: "संपर्क करें (Contact Us)",
  description: "संपादकीय डेस्क और समाचार सुझाव संपर्क विवरण।",
};

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();

  return (
    <CompliancePageShell
      title="संपर्क करें (Contact Us)"
      subtitle="समाचार सुझाव, सुधार अनुरोध और संपादकीय पूछताछ के लिए संपर्क विवरण।"
      lastUpdated="7 दिसंबर 2026"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4">
          <h2 className="text-lg font-bold text-ink">संपादकीय डेस्क</h2>
          {siteSettings.contact_email ? (
            <p className="font-brand text-sm font-semibold text-ink">
              <a
                href={`mailto:${siteSettings.contact_email}`}
                className="underline hover:text-accent-dark"
              >
                {siteSettings.contact_email}
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted">
              संपादकीय ईमेल विवरण शीघ्र ही अद्यतन किया जाएगा।
            </p>
          )}
        </div>

        <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4">
          <h2 className="text-lg font-bold text-ink">फ़ोन संपर्क</h2>
          {siteSettings.contact_phone ? (
            <p className="font-brand text-sm font-semibold text-ink">
              <a
                href={`tel:${siteSettings.contact_phone.replace(/[^+\d]/g, "")}`}
                className="underline tabular-nums hover:text-accent-dark"
              >
                {siteSettings.contact_phone}
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted">
              फ़ोन संपर्क विवरण शीघ्र ही अद्यतन किया जाएगा।
            </p>
          )}
        </div>

        {siteSettings.office_address ? (
          <div className="space-y-1.5 rounded-xl border border-rule bg-panel p-4 sm:col-span-2">
            <h2 className="text-lg font-bold text-ink">कार्यालय पता</h2>
            <p className="text-sm text-muted">{siteSettings.office_address}</p>
          </div>
        ) : null}

        <div className="rounded-xl border border-rule bg-surface p-4 text-xs text-muted sm:col-span-2">
          आचार संहिता या सामग्री से संबंधित शिकायत के लिए{" "}
          <Link href="/grievance-officer" className="font-semibold text-accent-dark underline">
            शिकायत निवारण अधिकारी पृष्ठ
          </Link>{" "}
          पर जाएं।
        </div>
      </div>
    </CompliancePageShell>
  );
}
