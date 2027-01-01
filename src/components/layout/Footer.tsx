import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { stegaClean } from "next-sanity";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/repository";
import type { SiteSettings } from "@/types/cms";
import { MastheadLogo } from "./MastheadLogo";

interface FooterProps {
  siteSettings?: SiteSettings;
}

export function Footer({ siteSettings = DEFAULT_SITE_SETTINGS }: FooterProps) {
  const telHref = siteSettings.contact_phone
    ? `tel:${stegaClean(siteSettings.contact_phone).replace(/[^+\d]/g, "")}`
    : "";

  const sectionLinks =
    siteSettings.footer_sections_links?.length > 0
      ? siteSettings.footer_sections_links
      : DEFAULT_SITE_SETTINGS.footer_sections_links;

  const policyLinks =
    siteSettings.footer_policy_links?.length > 0
      ? siteSettings.footer_policy_links
      : DEFAULT_SITE_SETTINGS.footer_policy_links;

  return (
    <footer
      lang="en"
      className="grain-surface relative mt-14 overflow-hidden border-t-2 border-t-accent bg-charcoal pb-[calc(4.75rem+env(safe-area-inset-bottom))] font-brand text-on-charcoal-muted [--focus-color:var(--color-accent-light)] md:mt-20 md:pb-0"
    >
      <div className="site-shell relative z-10 space-y-10 py-11 md:py-14">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F5F5F5]/14 pb-8 lg:flex-row lg:items-end">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-accent-light">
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
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-accent-light">
                  WhatsApp Updates
                </p>
                <h2 className="text-sm font-bold text-[#F5F5F5]">
                  Get Instant Breaking Alerts
                </h2>
              </div>
              <a
                href={stegaClean(siteSettings.whatsapp_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#F5F5F5]/75 bg-[#F5F5F5] px-4 text-xs font-bold text-[#121212] transition-[colors,transform] duration-150 ease-[var(--ease-out)] hover:border-accent-light hover:bg-accent-light hover:text-[#121212] active:scale-[0.97]"
              >
                <span>Join Channel</span>
                <ArrowUpRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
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
              logoUrl={siteSettings.site_logo_url}
            />
            <p className="max-w-sm text-[13px] leading-[1.7] text-on-charcoal-muted" lang="hi">
              {siteSettings.footer_about_hi}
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
                  href={`mailto:${stegaClean(siteSettings.contact_email)}`}
                  className="underline underline-offset-4 hover:text-accent-light"
                >
                  {siteSettings.contact_email}
                </a>
              </p>
            ) : null}
            {(siteSettings.youtube_url || siteSettings.x_url) ? (
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
                {siteSettings.youtube_url ? (
                  <a
                    href={stegaClean(siteSettings.youtube_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-accent-light"
                  >
                    YouTube ↗
                  </a>
                ) : null}
                {siteSettings.x_url ? (
                  <a
                    href={stegaClean(siteSettings.x_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-accent-light"
                  >
                    X (Twitter) ↗
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-[0.12em] uppercase text-[#F5F5F5]">
              Sections
            </h3>
            <ul lang="hi" className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
              {sectionLinks.map((item) => {
                const cleanHref = stegaClean(item.href);
                const isExternal = item.target_type === "external" && cleanHref.startsWith("http");
                return (
                  <li key={stegaClean(item.key) || cleanHref}>
                    {isExternal ? (
                      <a
                        href={cleanHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                      >
                        {item.label_hi}
                      </a>
                    ) : (
                      <Link
                        href={cleanHref}
                        className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                      >
                        {item.label_hi}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-[0.12em] uppercase text-[#F5F5F5]">
              Editorial &amp; Policies
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
              {policyLinks.map((item) => {
                const cleanHref = stegaClean(item.href);
                const isExternal = item.target_type === "external" && cleanHref.startsWith("http");
                return (
                  <li key={stegaClean(item.key) || cleanHref}>
                    {isExternal ? (
                      <a
                        href={cleanHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                      >
                        {item.label_hi}
                      </a>
                    ) : (
                      <Link
                        href={cleanHref}
                        className="text-on-charcoal-muted transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
                      >
                        {item.label_hi}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#F5F5F5]/14 pt-5 text-xs text-on-charcoal-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteSettings.site_tagline_en}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="/rss.xml"
              className="transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
            >
              RSS Feed
            </a>
            <a
              href="/sitemap.xml"
              className="transition-colors hover:text-[#F5F5F5] hover:underline underline-offset-4"
            >
              Sitemap
            </a>
            <a
              href="#main-content"
              className="font-semibold text-[#F5F5F5] transition-colors hover:text-accent-light hover:underline underline-offset-4"
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
