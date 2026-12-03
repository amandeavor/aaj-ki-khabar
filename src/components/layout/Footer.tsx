import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { MastheadLogo } from "./MastheadLogo";

const CATEGORY_LINKS = [
  { label: "देश", href: "/category/india" },
  { label: "राजनीति", href: "/category/politics" },
  { label: "खेल", href: "/category/sports" },
  { label: "मनोरंजन", href: "/category/entertainment" },
  { label: "बिज़नेस", href: "/category/business" },
  { label: "टेक", href: "/category/tech" },
  { label: "वीडियो", href: "/category/video" },
];

const STATE_LINKS = [
  { label: "उत्तराखंड", href: "/state/uttarakhand" },
  { label: "उत्तर प्रदेश", href: "/state/uttar-pradesh" },
  { label: "दिल्ली", href: "/state/delhi" },
  { label: "बिहार", href: "/state/bihar" },
  { label: "राजस्थान", href: "/state/rajasthan" },
  { label: "मध्य प्रदेश", href: "/state/madhya-pradesh" },
];

const COMPLIANCE_LINKS = [
  { label: "हमारे बारे में", href: "/about" },
  { label: "संपर्क करें", href: "/contact" },
  { label: "संपादकीय नीति", href: "/editorial-policy" },
  { label: "सुधार नीति", href: "/corrections-policy" },
  { label: "शिकायत अधिकारी", href: "/grievance-officer" },
  { label: "प्राइवेसी पॉलिसी", href: "/privacy-policy" },
  { label: "नियम व शर्तें", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="mt-8 border-t border-rule bg-charcoal pb-[calc(3.75rem+env(safe-area-inset-bottom))] text-on-charcoal-muted [--focus-color:var(--color-accent-light)] md:mt-12 md:pb-0">
      <div className="site-shell space-y-9 py-8 md:py-10">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/15 bg-white/5 p-4 md:p-5">
          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 size-6 shrink-0 text-emerald-300" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-white">WhatsApp पर ताज़ा ख़बरें</h2>
              <p className="text-sm text-on-charcoal-muted">ब्रेकिंग न्यूज़ और अपने राज्य के अपडेट पाएं।</p>
            </div>
          </div>
          <a
            href="https://whatsapp.com/channel/aajkikhabar"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-300 px-3.5 text-sm font-bold text-[#163629] hover:bg-emerald-200 focus-visible:outline-emerald-300"
          >
            चैनल से जुड़ें
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </section>

        {/* Directory Tree */}
        <div className="grid grid-cols-1 gap-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <MastheadLogo variant="dark" />
            <p className="text-xs leading-[1.8] text-on-charcoal-muted">
              तेज़, निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल। गूगल न्यूज़ और डिजिटल मीडिया आचार संहिता के अनुरूप प्रकाशित।
            </p>
            <p className="text-xs text-on-charcoal-muted">
              संपर्क:{" "}
              <a
                href="tel:+919412511844"
                className="font-brand font-semibold text-white tabular-nums hover:text-accent-light hover:underline"
              >
                +91 94125 11844
              </a>
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-on-charcoal-muted">
              प्रमुख श्रेणियां
            </h3>
            <ul className="grid grid-cols-2 gap-2">
              {CATEGORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-charcoal-muted hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-on-charcoal-muted">
              राज्य समाचार
            </h3>
            <ul className="grid grid-cols-2 gap-2">
              {STATE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-charcoal-muted hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-on-charcoal-muted">
              अनुपालन व नीतियां
            </h3>
            <ul className="space-y-2">
              {COMPLIANCE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-on-charcoal-muted hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/15 pt-5 text-xs text-on-charcoal-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 आज की खबर (Aaj Ki Khabar Digital Media Pvt. Ltd.)। सर्वाधिकार सुरक्षित।
          </p>
          <div className="flex flex-wrap gap-4 font-brand">
            <Link href="/news-sitemap.xml" className="hover:text-white hover:underline">
              News Sitemap
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white hover:underline">
              Archive Sitemap
            </Link>
            <Link href="/studio" className="hover:text-white hover:underline">
              Editorial Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
