export default function ArticleLoading() {
  return (
    <main
      className="mx-auto max-w-[1120px] space-y-6"
      aria-busy="true"
      aria-label="लेख लोड हो रहा है"
    >
      <div className="h-3 w-48 bg-rule" />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,740px)_minmax(17rem,21rem)]">
        <div className="space-y-5 border border-rule bg-surface p-5 sm:p-7 md:p-9">
          <div className="h-5 w-24 bg-rule" />
          <div className="h-9 w-full bg-rule" />
          <div className="h-9 w-3/4 bg-rule" />
          <div className="h-10 w-full border-y border-rule bg-panel" />
          <div className="aspect-video w-full border border-rule bg-panel" />
          <div className="space-y-3">
            <div className="h-24 w-full border border-rule bg-panel" />
            <div className="h-5 w-full bg-rule" />
            <div className="h-5 w-5/6 bg-rule" />
          </div>
        </div>

        <div className="hidden border border-rule bg-surface lg:block">
          <div className="h-12 border-b border-rule bg-panel" />
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 w-full border-b border-rule bg-panel" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
