export default function HomeLoading() {
  return (
    <main aria-busy="true" aria-label="ख़बरें लोड हो रही हैं" className="space-y-8 motion-safe:animate-pulse">
      <div aria-hidden="true" className="section-heading">
        <div className="h-8 w-36 rounded-md bg-rule" />
      </div>
      <div aria-hidden="true" className="grid gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-2xl border border-rule bg-surface">
          <div className="aspect-video bg-rule sm:aspect-[1.95/1]" />
          <div className="space-y-3 px-4 py-5">
            <div className="h-4 w-24 rounded bg-rule" />
            <div className="h-7 w-full rounded bg-rule" />
            <div className="h-7 w-4/5 rounded bg-rule" />
            <div className="h-4 w-5/6 rounded bg-rule" />
          </div>
        </div>
        <div className="hidden space-y-4 md:block">
          <div className="aspect-video rounded-xl bg-rule" />
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-14 rounded-lg bg-rule" />
          ))}
        </div>
        <div className="hidden space-y-4 rounded-2xl border border-rule bg-surface p-5 xl:block">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="h-14 rounded-lg bg-rule" />
          ))}
        </div>
      </div>
    </main>
  );
}
