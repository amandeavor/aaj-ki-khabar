import Script from "next/script";
import { SITE_CONFIG } from "@/config/site";

const GA_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;

export function GoogleAnalytics() {
  const gaId = SITE_CONFIG.analytics.gaMeasurementId;
  if (!GA_ID_PATTERN.test(gaId)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true,send_page_view:true});`}
      </Script>
    </>
  );
}
