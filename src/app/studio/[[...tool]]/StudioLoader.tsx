"use client";

import dynamic from "next/dynamic";

const StudioClient = dynamic(
  () => import("./StudioClient").then((mod) => mod.StudioClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-dvh w-full items-center justify-center bg-white p-8 text-center text-sm text-neutral-600">
        Loading CMS Studio…
      </div>
    ),
  }
);

export function StudioLoader() {
  return <StudioClient />;
}
