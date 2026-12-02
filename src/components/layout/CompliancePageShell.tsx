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
    <main className="mx-auto max-w-4xl space-y-5">
      <nav aria-label="ब्रेडक्रंब" className="text-xs text-muted">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="font-semibold hover:text-accent hover:underline">
              होम
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-ink">{title}</li>
        </ol>
      </nav>

      <article className="rounded-2xl border border-rule border-t-4 border-t-accent bg-surface p-6 md:p-8 space-y-5 shadow-xs">
        <header className="border-b border-rule pb-4 space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold leading-[1.35] text-ink">
            {title}
          </h1>
          <p className="text-base text-muted">{subtitle}</p>
          <p className="text-xs font-semibold text-muted">
            अंतिम अद्यतन: {lastUpdated}
          </p>
        </header>

        <div className="space-y-4 text-sm md:text-base leading-[1.85] text-ink">
          {children}
        </div>
      </article>
    </main>
  );
}
