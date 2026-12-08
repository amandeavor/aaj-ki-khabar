import { siteBaseUrl } from "@/lib/sanity/env";

export interface EditorialSiteConfig {
  nameHi: string;
  nameEn: string;
  taglineHi: string;
  taglineEn: string;
  baseUrl: string;
  locale: string;
  language: string;
  timezone: string;
  logoPath: string;
  editorial: {
    email: string;
    phone: string;
    officeAddress: string;
    grievanceOfficerName: string;
    grievanceOfficerEmail: string;
    grievanceOfficerDesignation: string;
  };
  social: {
    whatsappUrl: string;
    youtubeUrl: string;
    xUrl: string;
  };
  monetization: {
    adsensePublisherId: string;
  };
  analytics: {
    gaMeasurementId: string;
  };
  seo: {
    indexNowKey: string;
  };
}

/**
 * Centralized publication, legal, and compliance configuration.
 * Blank legal/contact values intentionally avoid fabricating fake identities
 * and are enriched from Sanity `siteSettings` or environment variables at runtime.
 */
export const SITE_CONFIG: EditorialSiteConfig = {
  nameHi: "ताज़ा समाचार",
  nameEn: "Taaza Samachar",
  taglineHi: "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल",
  taglineEn: "Facts, Context & Clarity",
  baseUrl: siteBaseUrl,
  locale: "hi_IN",
  language: "hi-IN",
  timezone: "Asia/Kolkata",
  logoPath: "/assets/logo-512x512.svg",
  editorial: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "",
    officeAddress: process.env.NEXT_PUBLIC_OFFICE_ADDRESS?.trim() || "",
    grievanceOfficerName: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME?.trim() || "",
    grievanceOfficerEmail: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_EMAIL?.trim() || "",
    grievanceOfficerDesignation: "Grievance Redressal Officer (IT Rules 2021)",
  },
  social: {
    whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_URL?.trim() || "",
    youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL?.trim() || "",
    xUrl: process.env.NEXT_PUBLIC_X_URL?.trim() || "",
  },
  monetization: {
    adsensePublisherId: process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID?.trim() || "",
  },
  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_ID?.trim() || "",
  },
  seo: {
    indexNowKey: process.env.INDEXNOW_KEY?.trim() || "",
  },
};
