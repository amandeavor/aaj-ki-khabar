export default function HomeLoading() {
  return (
    <main aria-busy="true" aria-label="ख़बरें लोड हो रही हैं" className="space-y-8">
      <div aria-hidden="true" className="section-heading">
        <div className="h-7 w-40 bg-rule" />
      </div>
      <div
        aria-hidden="true"
        className="grid gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="border border-rule bg-surface">
          <div className="aspect-video bg-panel sm:aspect-[1.9/1]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-28 bg-rule" />
            <div className="h-7 w-full bg-rule" />
            <div className="h-7 w-4/5 bg-rule" />
            <div className="h-4 w-5/6 bg-rule" />
          </div>
        </div>
        <div className="hidden space-y-4 md:block">
          <div className="aspect-video border border-rule bg-panel" />
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-14 border-b border-rule bg-surface" />
          ))}
        </div>
        <div className="hidden space-y-3 border border-rule bg-surface p-4 xl:block">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="h-12 border-b border-rule bg-panel" />
          ))}
        </div>
      </div>
    </main>
  );
}
