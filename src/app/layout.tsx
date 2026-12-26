import type { Metadata } from "next";
import {
  Archivo,
  Instrument_Serif,
  Mukta,
  Noto_Serif_Devanagari,
} from "next/font/google";
import { stegaClean } from "next-sanity";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { getSiteSettings } from "@/lib/cms/repository";
import { isDraftPreviewActive } from "@/lib/sanity/client";
import { siteBaseUrl } from "@/lib/sanity/env";
import "./globals.css";

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["700"],
  display: "swap",
  variable: "--font-headline-hi",
});

const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-body-hi",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-archivo",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  display: "swap",
  variable: "--font-serif-italic",
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, inPreview] = await Promise.all([
    getSiteSettings().catch(() => null),
    isDraftPreviewActive(),
  ]);

  const siteName = stegaClean(settings?.site_title_hi) || "ताज़ा समाचार";
  const defaultTitle =
    stegaClean(settings?.default_seo_title) ||
    "ताज़ा समाचार | Taaza Samachar — आज की ताज़ा हिंदी खबरें, Breaking News";
  const defaultDescription =
    stegaClean(settings?.default_seo_description) ||
    "ताज़ा समाचार (tazasamacharlive.com) — देश, उत्तराखंड, उत्तर प्रदेश, दिल्ली, बिहार, राजनीति, खेल, बिज़नेस और टेक की सबसे तेज़ और निष्पक्ष हिंदी खबरें।";
  const ogImage =
    stegaClean(settings?.default_og_image_url) ||
    `${siteBaseUrl}/assets/og-default.jpg`;

  return {
    metadataBase: new URL(siteBaseUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description: defaultDescription,
    icons: {
      icon: [
        { url: "/assets/logo-512x512.png", type: "image/png", sizes: "512x512" },
        { url: "/assets/logo-512x512.svg", type: "image/svg+xml" },
      ],
      apple: "/assets/logo-512x512.png",
    },
    robots: inPreview
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          "max-image-preview": "large",
        },
    openGraph: {
      type: "website",
      locale: "hi_IN",
      siteName,
      url: siteBaseUrl,
      ...(ogImage
        ? {
            images: [{ url: ogImage, width: 1200, height: 630 }],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    alternates: {
      types: {
        "application/rss+xml": `${siteBaseUrl}/rss.xml`,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      suppressHydrationWarning
      className={`${notoSerifDevanagari.variable} ${mukta.variable} ${archivo.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <meta name="google" content="notranslate" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(location.pathname.startsWith('/studio')){document.documentElement.classList.remove('dark');return;}var t=localStorage.getItem('ts-theme')||localStorage.getItem('akk-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  );
}
