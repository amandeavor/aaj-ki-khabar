import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "CMS Studio | Taaza Samachar",
  referrer: "same-origin",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function StudioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div id="studio-shell" className="min-h-dvh w-full bg-white text-ink">
      {children}
    </div>
  );
}
