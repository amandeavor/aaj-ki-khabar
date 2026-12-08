import { VisualEditing } from "next-sanity/visual-editing";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { isDraftPreviewActive } from "@/lib/sanity/client";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const inDraftMode = await isDraftPreviewActive();

  return (
    <>
      {inDraftMode ? <PreviewBanner /> : null}
      <SiteChrome>{children}</SiteChrome>
      {inDraftMode ? <VisualEditing /> : null}
    </>
  );
}
