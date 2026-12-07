import type { Metadata } from "next";
import Link from "next/link";
import { isSanityConfigured } from "@/lib/sanity/env";
import { StudioLoader } from "./StudioLoader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CMS Studio | Taaza Samachar",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-4 border border-neutral-300 bg-white p-6">
          <p className="font-sans text-xs font-semibold uppercase tracking-wide text-neutral-500">
            CMS Studio (/studio)
          </p>
          <h1 className="text-2xl font-bold leading-[1.35]">
            Sanity Project ID Not Configured
          </h1>
          <p className="text-base leading-[1.7] text-neutral-700">
            Please set{" "}
            <code className="bg-neutral-100 px-1.5 py-0.5 font-mono text-sm">
              NEXT_PUBLIC_SANITY_PROJECT_ID
            </code>{" "}
            in your environment variables to enable the CMS Studio.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block border border-neutral-900 px-4 py-2 text-sm font-semibold hover:bg-neutral-100"
            >
              ← Back to Homepage
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <StudioLoader />;
}
