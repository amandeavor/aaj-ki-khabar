import type { Metadata } from "next";
import Link from "next/link";
import { isSanityConfigured } from "@/lib/sanity/env";
import { StudioLoader } from "./StudioLoader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sanity Studio | आज की खबर",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="border border-neutral-300 bg-white p-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 font-sans">
            Sanity CMS Studio (/studio)
          </p>
          <h1 className="text-2xl font-bold leading-[1.35]">
            आज की खबर — संपादकीय CMS स्टूडियो
          </h1>
          <p className="text-base leading-[1.8] text-neutral-700">
            अभी <code className="bg-neutral-100 px-1.5 py-0.5 text-sm font-mono">NEXT_PUBLIC_SANITY_PROJECT_ID</code> सेट नहीं है, इसलिए पोर्टल{" "}
            <code className="bg-neutral-100 px-1.5 py-0.5 text-sm font-mono">src/data/seed.ts</code> के बिल्ट-इन हिंदी डेटा के साथ चल रहा है।
          </p>
          <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
            <h2 className="font-semibold">सक्रिय स्कीमा (6 Core + Tag):</h2>
            <ul className="list-disc pl-5 space-y-1 text-neutral-700">
              <li><code>article</code> — समाचार लेख (Hinglish slug, Unicode NFC/Kruti Dev guard, Portable Text)</li>
              <li><code>liveUpdate</code> — लाइव ब्लॉग अपडेट (Pinned & reverse-chronological)</li>
              <li><code>breakingTicker</code> — ब्रेकिंग न्यूज़ टिकर (expiry-aware)</li>
              <li><code>categoryOrRegion</code> — श्रेणी और राज्य/शहर टैक्सोनॉमी</li>
              <li><code>author</code> — संवाददाता एवं E-E-A-T प्रोफ़ाइल</li>
              <li><code>adSlot</code> — CLS-सुरक्षित विज्ञापन स्लॉट</li>
            </ul>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block border border-neutral-900 px-4 py-2 text-sm font-semibold hover:bg-neutral-100"
            >
              ← होमपेज पर लौटें
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <StudioLoader />;
}
