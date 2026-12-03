import type { Metadata } from "next";
import Link from "next/link";
import { getAllRegions } from "@/lib/cms/repository";
import { formatISTDateOnly } from "@/lib/hindi";

export const metadata: Metadata = {
  title: "ई-पेपर (E-Paper) — आज की खबर",
  description: "आज की खबर का दैनिक डिजिटल संस्करण और क्षेत्रीय संस्करण।",
};

export default function EPaperPage() {
  const regions = getAllRegions();
  const today = formatISTDateOnly(new Date());

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <header className="rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-6 space-y-2 shadow-xs">
        <h1 className="text-2xl md:text-3xl font-bold leading-[1.35] text-ink">
          आज की खबर — डिजिटल ई-पेपर संस्करण
        </h1>
        <p className="text-sm font-semibold text-accent">दिनांक: {today}</p>
        <p className="text-base leading-[1.8] text-muted">
          अपने राज्य और शहर का दैनिक डिजिटल समाचार संस्करण चुनें। सभी क्षेत्रीय संस्करण हिंदी Unicode टेक्स्ट और त्वरित पठनीयता के लिए अनुकूलित हैं।
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {regions.map((region) => (
          <div
            key={region.id}
            className="rounded-2xl border border-rule bg-surface p-5 space-y-2.5 transition-shadow hover:shadow-md"
          >
            <h2 className="text-lg font-bold text-ink">
              {region.name_hi} संस्करण
            </h2>
            <p className="text-xs leading-[1.7] text-muted">
              {region.seo_description}
            </p>
            <Link
              href={`/state/${region.slug_en}`}
              className="inline-block rounded-full border border-rule-strong bg-panel px-3.5 py-1.5 text-xs font-bold text-ink transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-white dark:hover:text-canvas"
            >
              संस्करण पढ़ें →
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}
