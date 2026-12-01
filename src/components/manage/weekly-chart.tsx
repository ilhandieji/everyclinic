/** Bars for request counts per week, oldest on the right edge's opposite (RTL reads newest first). */
export function WeeklyChart({ counts, label }: { counts: number[]; label: string }) {
  const max = Math.max(1, ...counts);
  const total = counts.reduce((sum, value) => sum + value, 0);
  return (
    <figure className="flex flex-col gap-3">
      <div className="flex h-40 items-end gap-2" role="img" aria-label={`${label}: مجموع ${total.toLocaleString("fa-IR")} در ${counts.length.toLocaleString("fa-IR")} هفته`}>
        {/* RTL: the newest week sits at the start (right). */}
        {[...counts].reverse().map((value, index) => (
          <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="tabular text-xs text-muted-foreground">{value > 0 ? value.toLocaleString("fa-IR") : ""}</span>
            <span
              className={index === 0 ? "w-full rounded-t-lg bg-primary" : "w-full rounded-t-lg bg-primary/35"}
              style={{ height: `${Math.max(4, (value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <figcaption className="flex justify-between text-xs text-muted-foreground">
        <span>این هفته</span>
        <span>{counts.length.toLocaleString("fa-IR")} هفته پیش</span>
      </figcaption>
    </figure>
  );
}
