import Link from "next/link";

interface CompliancePageShellProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export function CompliancePageShell({
  title,
  subtitle,
  lastUpdated,
  children,
}: CompliancePageShellProps) {
  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <nav aria-label="ब्रेडक्रंब" className="meta-mono text-[11px] text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-accent-dark hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{title}</li>
        </ol>
      </nav>

      <article className="space-y-6 border border-rule-strong border-t-4 border-t-accent bg-surface p-6 md:p-9">
        <header className="space-y-2.5 border-b border-rule pb-5">
          <span className="meta-mono text-[10px] text-accent-dark" lang="en">
            [ EDITORIAL COMPLIANCE ]
          </span>
          <h1 className="hindi-matra-safe text-2xl font-extrabold leading-[1.25] text-ink md:text-4xl">
            {title}
            <span className="text-accent" aria-hidden="true">.</span>
          </h1>
          <p className="text-base text-muted">{subtitle}</p>
          <p className="meta-mono text-[11px] text-muted">
            अंतिम अद्यतन: {lastUpdated}
          </p>
        </header>

        <div className="space-y-4 text-sm leading-[1.85] text-ink md:text-base">
          {children}
        </div>
      </article>
    </main>
  );
}
