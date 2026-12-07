import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/repository";
import type { SiteSettings } from "@/types/cms";
import { MastheadLogo } from "./MastheadLogo";

const SECTION_LINKS = [
  { label: "India", href: "/category/india" },
  { label: "Politics", href: "/category/politics" },
  { label: "Sports", href: "/category/sports" },
  { label: "Entertainment", href: "/category/entertainment" },
  { label: "Business", href: "/category/business" },
  { label: "Tech", href: "/category/tech" },
];

const POLICY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Editorial Policy", href: "/editorial-policy" },
  { label: "Corrections Policy", href: "/corrections-policy" },
  { label: "Grievance Officer", href: "/grievance-officer" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
];

interface FooterProps {
  siteSettings?: SiteSettings;
}

export function Footer({ siteSettings = DEFAULT_SITE_SETTINGS }: FooterProps) {
  const telHref = siteSettings.contact_phone
    ? `tel:${siteSettings.contact_phone.replace(/[^+\d]/g, "")}`
    : "";

  return (
    <footer
      lang="en"
      className="grain-surface relative mt-14 overflow-hidden border-t-2 border-t-accent bg-charcoal pb-[calc(3.75rem+env(safe-area-inset-bottom))] font-brand text-on-charcoal-muted [--focus-color:var(--color-accent-light)] md:mt-20 md:pb-0"
    >
      <div className="site-shell relative z-10 space-y-10 py-11 md:py-14">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F5F5F5]/14 pb-8 lg:flex-row lg:items-end">
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-accent-light">
              {siteSettings.site_tagline_en}
            </p>
            <p className="text-[clamp(1.75rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F5F5]">
              Facts, Context &amp;{" "}
              <span className="accent-serif font-normal text-accent-light">
                Clarity
              </span>
              <span className="text-accent-light" aria-hidden="true">
                .
              </span>
            </p>
          </div>

          {siteSettings.whatsapp_url ? (
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F5F5F5]/18 bg-[#F5F5F5]/[0.04] p-4 sm:min-w-[320px]">
              <div className="space-y-0.5">
                <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-accent-light">
                  WhatsApp Updates
                </p>
                <h2 className="text-sm font-bold text-[#F5F5F5]">
                  Get Instant Breaking Alerts
                </h2>
              </div>
              <a
                href={siteSettings.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#F5F5F5]/75 bg-[#F5F5F5] px-4 text-xs font-bold text-[#121212] transition-colors hover:border-accent-light hover:bg-accent-light hover:text-[#121212]"
              >
                <span>Join Channel</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </section>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-8 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <MastheadLogo
              variant="dark"
              titleHi={siteSettings.site_title_hi}
              taglineEn={siteSettings.site_tagline_en}
            />
            <p className="max-w-sm text-[13px] leading-[1.7] text-on-charcoal-muted">
              Independent digital newsroom delivering verified national, regional,
              business, sports, and technology reporting across India.
            </p>
            {siteSettings.contact_phone ? (
              <p className="text-xs font-medium text-[#F5F5F5]">
                Phone:{" "}
                <a
                  href={telHref}
                  className="underline underline-offset-4 hover:text-accent-light"
                >
                  {siteSettings.contact_phone}
                </a>
              </p>
            ) : null}
            {siteSettings.contact_email ? (
              <p className="text-xs font-medium text-[#F5F5F5]">
                Email:{" "}
                <a
                  href={`mailto:${siteSettings.contact_email}`}
                  className="underline underline-offset-4 hover:text-accent-light"
                >
                  {siteSettings.contact_email}
                </a>
              </p>
            ) : null}
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-[0.12em] uppercase text-[#F5F5F5]">
              Sections
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
              {SECTION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-[0.12em] uppercase text-[#F5F5F5]">
              Editorial &amp; Policies
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
              {POLICY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#F5F5F5]/14 pt-5 text-xs text-on-charcoal-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {siteSettings.site_tagline_en}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-5 text-[12px] font-medium">
            <Link
              href="/news-sitemap.xml"
              className="hover:text-[#F5F5F5] hover:underline underline-offset-4"
            >
              News Sitemap
            </Link>
            <Link
              href="/sitemap.xml"
              className="hover:text-[#F5F5F5] hover:underline underline-offset-4"
            >
              Archive Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
