export default function ArticleLoading() {
  return (
    <main className="mx-auto max-w-[1080px] space-y-5 motion-safe:animate-pulse" aria-busy="true" aria-label="लेख लोड हो रहा है">
      <div className="h-4 w-48 rounded bg-rule" />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,720px)_minmax(16rem,20rem)]">
        <div className="space-y-4 rounded-2xl border border-rule bg-surface p-4 sm:p-6 md:p-7">
          <div className="h-7 w-24 rounded-md bg-accent-wash" />
          <div className="h-9 w-full rounded bg-rule" />
          <div className="h-9 w-3/4 rounded bg-rule" />
          <div className="h-12 w-full rounded bg-rule" />
          <div className="h-9 w-5/6 rounded bg-rule" />
          <div className="aspect-video w-full rounded-xl bg-rule" />
          <div className="space-y-4">
            <div className="h-10 w-56 max-w-full rounded-lg bg-rule" />
            <div className="h-28 w-full rounded-xl bg-accent-wash" />
            <div className="h-5 w-full rounded bg-rule" />
          </div>
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-rule bg-surface lg:block">
          <div className="h-14 bg-rule" />
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 w-full rounded bg-rule" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
