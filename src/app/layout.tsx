import type { Metadata } from "next";
import {
  Archivo,
  Instrument_Serif,
  Mukta,
  Noto_Serif_Devanagari,
} from "next/font/google";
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
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif-italic",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: {
    default: "ताज़ा समाचार (Taaza Samachar) — ताज़ा हिंदी समाचार, देश, राज्य और विश्लेषण",
    template: "%s | ताज़ा समाचार",
  },
  description:
    "ताज़ा समाचार (tazasamacharlive.com) — भारत, उत्तराखंड, उत्तर प्रदेश, दिल्ली, बिहार, राजनीति, खेल, बिज़नेस और टेक की ताज़ा और तथ्यपरक हिंदी खबरें।",
  icons: { icon: "/assets/logo-512x512.svg" },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "ताज़ा समाचार",
    url: siteBaseUrl,
  },
  alternates: {
    canonical: siteBaseUrl,
  },
};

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
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(location.pathname.startsWith('/studio')){document.documentElement.classList.remove('dark');return;}var t=localStorage.getItem('ts-theme')||localStorage.getItem('akk-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-screen antialiased transition-colors duration-150">{children}</body>
    </html>
  );
}
