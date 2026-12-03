import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteBaseUrl } from "@/lib/sanity/env";
import "./globals.css";

const tiroDevanagariHindi = localFont({
  src: "./fonts/tiro-devanagari-hindi.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-display-hi",
  preload: false,
  adjustFontFallback: false,
});

const notoSansDevanagari = localFont({
  src: "./fonts/noto-sans-devanagari.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-devanagari",
  adjustFontFallback: false,
});

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: {
    default: "आज की खबर (Aaj Ki Khabar) — ताज़ा हिंदी समाचार, देश, राज्य और विश्लेषण",
    template: "%s | आज की खबर",
  },
  description:
    "आज की खबर (aajkikhabar.in) — भारत, उत्तराखंड, उत्तर प्रदेश, दिल्ली, बिहार, राजनीति, खेल, बिज़नेस और टेक की ताज़ा और तथ्यपरक हिंदी खबरें।",
  icons: { icon: "/assets/logo-512x512.svg" },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "आज की खबर",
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
      className={`${tiroDevanagariHindi.variable} ${notoSansDevanagari.variable} ${inter.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(location.pathname.startsWith('/studio')){document.documentElement.classList.remove('dark');return;}var t=localStorage.getItem('akk-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-screen antialiased transition-colors duration-150">{children}</body>
    </html>
  );
}
