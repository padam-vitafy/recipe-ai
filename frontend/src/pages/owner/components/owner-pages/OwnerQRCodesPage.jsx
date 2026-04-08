import { EmptyCopy } from '../OwnerShared';

export function OwnerQRCodesPage({ qrCode, restaurantName, hourlyHeat, menuUploaded }) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-100">QR Codes</h2>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Primary QR</h3>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
            {qrCode ? <img src={qrCode} alt="Restaurant QR code" className="w-full rounded-lg" /> : <EmptyCopy text="Create a restaurant first." />}
          </div>
          <button
            onClick={() => {
              if (!qrCode) return;
              const link = document.createElement('a');
              link.href = qrCode;
              link.download = `${restaurantName.replace(/\s+/g, '-').toLowerCase()}-qr.png`;
              link.click();
            }}
            className="mt-3 w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Download Primary QR
          </button>
          {!menuUploaded && (
            <div className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
              No menu uploaded yet. Guests can still open chat from this QR, but answers may be limited until a menu PDF is uploaded.
            </div>
          )}
        </section>

        <section className="xl:col-span-2 rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Scan Heatmap by Hour</h3>
          <div className="grid grid-cols-12 gap-1">
            {hourlyHeat.map((v, idx) => (
              <div
                key={`hour-${idx}`}
                title={`${idx}:00 · ${v} scans`}
                className="h-8 rounded-sm"
                style={{ backgroundColor: `rgba(16, 185, 129, ${0.08 + v / 14})` }}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400">Data is currently modeled from available scan totals. Event-level scan timestamps unlock exact heatmaps.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
        <h3 className="text-base font-semibold text-slate-100 mb-3">Table-specific QR (MVP)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {['Table 1', 'Table 2', 'Patio A'].map((label) => (
            <div key={label} className="rounded-lg border border-slate-700 bg-slate-950 p-3">
              <p className="text-sm text-slate-200">{label}</p>
              <p className="text-xs text-slate-400 mt-1">Scoped label UI ready. Backend tokenization can be added in next phase.</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
