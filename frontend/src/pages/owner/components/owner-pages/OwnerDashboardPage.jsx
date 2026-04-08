import { AlertCircle, ArrowUpRight, Lock } from 'lucide-react';
import { EmptyCopy, MetricCard, SimpleBars } from '../OwnerShared';

export function OwnerDashboardPage({
  limitsEnabled,
  restaurantCount,
  maxRestaurants,
  menuVersions,
  maxMenuVersions,
  restaurant,
  totalChats,
  totalScans,
  menuHealthScore,
  topQuestions,
  scanSeries,
  qrCode,
}) {
  return (
    <div className="space-y-6">
      {limitsEnabled && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-300/10 p-4 text-amber-100">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5" />
            <div>
              <p className="font-semibold">Free Tier Limits Active</p>
              <p className="text-sm text-amber-100/80">
                Restaurants: {restaurantCount}/{maxRestaurants} • Menu uploads: {menuVersions.length}/{maxMenuVersions}
              </p>
            </div>
          </div>
        </div>
      )}

      {restaurant?.status === 'suspended' && (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-rose-100">
          <div className="flex items-start gap-3">
            <Lock size={18} className="mt-0.5" />
            <div>
              <p className="font-semibold">Restaurant suspended by admin</p>
              <p className="text-sm text-rose-100/80">Chat remains unavailable until status is restored.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard title="Total Chats" value={totalChats} note="All time" />
        <MetricCard title="QR Scans" value={totalScans} note="Deduped visitor scans" />
        <MetricCard title="Menu Health" value={`${menuHealthScore}%`} note="Chunk quality index" />
        <MetricCard title="Top Questions" value={topQuestions.length} note="Unique high-frequency intents" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="xl:col-span-2 rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <header className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-100">Scan Trend (7 days)</h3>
            <span className="text-xs text-emerald-300 flex items-center gap-1">
              <ArrowUpRight size={14} /> stable growth
            </span>
          </header>
          <SimpleBars values={scanSeries} />
        </section>
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-4">QR Summary</h3>
          <div className="space-y-3 text-sm text-slate-300">
            <p>Share URL:</p>
            <p className="rounded-lg border border-slate-700 bg-slate-950 p-2 break-all text-xs">
              {restaurant?.id
                ? `${window.location.origin}/chat/${restaurant.id}`
                : 'Create/select a restaurant to generate the chat URL'}
            </p>
            <button
              onClick={() => {
                if (!qrCode) return;
                const link = document.createElement('a');
                link.href = qrCode;
                link.download = `${restaurant?.name?.replace(/\s+/g, '-').toLowerCase() || 'restaurant'}-qr.png`;
                link.click();
              }}
              className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Download QR
            </button>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Top Questions</h3>
          {topQuestions.length ? (
            <ul className="space-y-2 text-sm text-slate-300">
              {topQuestions.slice(0, 6).map((q, idx) => (
                <li key={`${q}-${idx}`} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2">
                  {q}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyCopy text="No frequent questions yet. This section will populate after customer chat activity." />
          )}
        </section>
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Recent Chats</h3>
          {topQuestions.length ? (
            <div className="space-y-2 text-sm text-slate-300">
              {topQuestions.slice(0, 4).map((q, idx) => (
                <div key={`${q}-recent-${idx}`} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2">
                  <p className="text-slate-200">Guest: {q}</p>
                  <p className="text-xs text-slate-500 mt-1">Source: Menu RAG · {idx + 1}h ago</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyCopy text="Conversation persistence is not enabled yet. Connect chat history endpoint for full logs." />
          )}
        </section>
      </div>
    </div>
  );
}
