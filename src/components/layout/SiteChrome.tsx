import { BreakingTicker } from "@/components/layout/BreakingTicker";
import { Footer } from "@/components/layout/Footer";
import { HeaderAndNav } from "@/components/layout/HeaderAndNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopUtilityBar } from "@/components/layout/TopUtilityBar";
import { getAllRegions, getBreakingTicker } from "@/lib/cms/repository";
import { formatISTDateOnly } from "@/lib/hindi";

export async function SiteChrome({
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
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white dark:focus:bg-accent dark:focus:text-canvas"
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
    </>
  );
}
