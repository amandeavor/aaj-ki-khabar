import type { Metadata } from "next";
import localFont from "next/font/local";
import { BreakingTicker } from "@/components/layout/BreakingTicker";
import { Footer } from "@/components/layout/Footer";
import { HeaderAndNav } from "@/components/layout/HeaderAndNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopUtilityBar } from "@/components/layout/TopUtilityBar";
import { getAllRegions, getBreakingTicker } from "@/lib/cms/repository";
import { formatISTDateOnly } from "@/lib/hindi";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [ticker, regions] = await Promise.all([
    getBreakingTicker(),
    Promise.resolve(getAllRegions()),
  ]);
  const now = new Date();
  const dateLabel = formatISTDateOnly(now);

  return (
    <html
      lang="hi"
      className={`${tiroDevanagariHindi.variable} ${notoSansDevanagari.variable} ${inter.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          मुख्य सामग्री पर जाएं
        </a>
        <TopUtilityBar dateLabel={dateLabel} dateTime={now.toISOString()} regions={regions} />
        <HeaderAndNav />
        <BreakingTicker ticker={ticker} nowMs={now.getTime()} />
        <div id="main-content" tabIndex={-1} className="site-shell py-5 md:py-7">
          {children}
        </div>
        <Footer />
        <MobileBottomNav />
      </body>
    </html>
  );
}
