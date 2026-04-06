export function MetricCard({ title, value, note }) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-100">{value}</p>
      <p className="mt-2 text-xs text-slate-400">{note}</p>
    </section>
  );
}

export function InsightCard({ title, body }) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-2 text-sm text-slate-300 leading-relaxed">{body}</p>
    </section>
  );
}

export function EmptyCopy({ text }) {
  return <p className="rounded-lg border border-dashed border-slate-600 bg-slate-950 px-3 py-4 text-sm text-slate-400">{text}</p>;
}

export function SimpleBars({ values }) {
  const max = Math.max(...values, 1);
  return (
    <div className="grid grid-cols-7 gap-2">
      {values.map((value, idx) => (
        <div key={`bar-${idx}`} className="flex flex-col items-center justify-end gap-1">
          <div className="h-28 w-full rounded-lg bg-slate-800/70 p-1 flex items-end">
            <div
              className="w-full rounded-md bg-gradient-to-t from-cyan-400 to-emerald-300"
              style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-500">D{idx + 1}</span>
        </div>
      ))}
    </div>
  );
}
