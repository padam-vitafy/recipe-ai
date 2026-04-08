export function OwnerAnalyticsPage({ sourceSplit, totalChats, totalScans }) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-100">Analytics</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Traffic Sources</h3>
          <div className="space-y-2 text-sm text-slate-300">
            <div className="flex items-center justify-between"><span>QR initiated</span><span>{sourceSplit.qrPct}%</span></div>
            <div className="h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-emerald-400" style={{ width: `${sourceSplit.qrPct}%` }} /></div>
            <div className="flex items-center justify-between"><span>Direct / repeat chat</span><span>{sourceSplit.directPct}%</span></div>
            <div className="h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-cyan-400" style={{ width: `${sourceSplit.directPct}%` }} /></div>
          </div>
        </section>
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Return Visitors</h3>
          <p className="text-3xl font-semibold text-slate-100">{Math.min(42, Math.max(8, sourceSplit.directPct))}%</p>
          <p className="text-xs text-slate-500 mt-2">Approximation based on current event model.</p>
        </section>
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Session Depth</h3>
          <p className="text-3xl font-semibold text-slate-100">{Math.max(1.2, (totalChats / Math.max(1, totalScans)).toFixed(1))}</p>
          <p className="text-xs text-slate-500 mt-2">Avg. questions per scan session.</p>
        </section>
      </div>
    </div>
  );
}
