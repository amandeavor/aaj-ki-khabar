import { BreakingTicker } from "@/components/layout/BreakingTicker";
import { Footer } from "@/components/layout/Footer";
import { HeaderAndNav } from "@/components/layout/HeaderAndNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import {
  getBreakingTickers,
  getSiteSettings,
} from "@/lib/cms/repository";

export async function SiteChrome({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [tickers, siteSettings] = await Promise.all([
    getBreakingTickers(),
    getSiteSettings(),
  ]);
  const now = new Date();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-rule-strong focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-surface"
      >
        मुख्य सामग्री पर जाएं
      </a>
      <HeaderAndNav
        siteTitleHi={siteSettings.site_title_hi}
        siteTaglineEn={siteSettings.site_tagline_en}
        siteLogoUrl={siteSettings.site_logo_url}
        menuItems={siteSettings.header_menu_items}
      />
      <BreakingTicker tickers={tickers} nowMs={now.getTime()} />
      <div id="main-content" tabIndex={-1} className="site-shell py-6 md:py-9">
        {children}
      </div>
      <Footer siteSettings={siteSettings} />
      <MobileBottomNav items={siteSettings.mobile_bottom_nav} />
    </>
  );
}
