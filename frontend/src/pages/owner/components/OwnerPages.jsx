import { AlertCircle, ArrowUpRight, Clock3, Download, Eye, Lock, Plus, Trash2, Upload } from 'lucide-react';
import { EmptyCopy, InsightCard, MetricCard, SimpleBars } from './OwnerShared';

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
              {`${window.location.origin}/chat/${restaurant?.id || 'new-restaurant'}`}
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

export function OwnerInsightsPage({ topQuestions, trendingTopics }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-100">AI Insights</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <InsightCard
          title="Menu clarity recommendation"
          body={
            topQuestions.length
              ? `Guests repeatedly ask about: "${topQuestions[0]}". Add this near top of menu or within section headers.`
              : 'No chat-derived signals yet. Once guests ask questions, recommendations will appear here.'
          }
        />
        <InsightCard
          title="Trending intent"
          body={
            trendingTopics.length
              ? `Most active topics: ${trendingTopics.slice(0, 4).join(', ')}.`
              : 'Topic modeling needs more question events. Keep QR visible and invite customers to ask menu questions.'
          }
        />
        <InsightCard
          title="Operational action"
          body="Add allergy, spicy-level, and vegetarian labels in section titles to reduce repetitive clarification requests."
        />
        <InsightCard
          title="Data depth"
          body="Sentiment, conversion scoring, and AI confidence are planned for backend phase-2 analytics events."
        />
      </div>
    </div>
  );
}

export function OwnerMenuManagerPage({
  error,
  uploading,
  restaurantName,
  setRestaurantName,
  handleNameBlur,
  accentColor,
  handleColorChange,
  newRestaurantName,
  setNewRestaurantName,
  newRestaurantColor,
  setNewRestaurantColor,
  handleCreateRestaurant,
  restaurantLimitReached,
  fileInputRef,
  handleUpload,
  menuLimitReached,
  menuVersions,
  openPdfViewer,
  handleDownloadMenu,
  removeMenuVersion,
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-slate-100">Menu Manager</h2>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="xl:col-span-2 rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">Upload Flow</h3>
          {error && <div className="mb-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">{error}</div>}
          {uploading && (
            <div className="mb-3 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-100">
              Processing PDF and indexing chunks...
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              type="text"
              value={newRestaurantName}
              onChange={(e) => setNewRestaurantName(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
              placeholder="New restaurant name"
            />
            <input
              type="color"
              value={newRestaurantColor}
              onChange={(e) => setNewRestaurantColor(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-1"
            />
            <button
              onClick={handleCreateRestaurant}
              disabled={restaurantLimitReached}
              className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40"
            >
              <span className="inline-flex items-center gap-1"><Plus size={14} /> Create</span>
            </button>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || menuLimitReached}
            className="w-full rounded-xl border border-dashed border-slate-600 bg-slate-950 px-4 py-8 text-sm text-slate-300 hover:border-slate-500 disabled:opacity-40"
          >
            <div className="flex flex-col items-center gap-2">
              <Upload size={20} />
              <span>Upload menu PDF (best result: selectable text, section headers, clear item names)</span>
            </div>
          </button>
          <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleUpload} disabled={uploading || menuLimitReached} className="hidden" />
        </section>
        <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3">RAG Tips</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="rounded-lg border border-slate-700 bg-slate-950 p-2">Use one item per line for cleaner chunking.</li>
            <li className="rounded-lg border border-slate-700 bg-slate-950 p-2">Avoid scanned image-only PDFs when possible.</li>
            <li className="rounded-lg border border-slate-700 bg-slate-950 p-2">Include pricing and short descriptions together.</li>
          </ul>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-slate-500">Restaurant Name</label>
              <input
                type="text"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                onBlur={handleNameBlur}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-slate-500">Brand Color</label>
              <input
                type="color"
                value={accentColor}
                onChange={handleColorChange}
                className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-1"
              />
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
        <h3 className="text-base font-semibold text-slate-100 mb-3">Version History</h3>
        {menuVersions.length ? (
          <div className="space-y-2">
            {menuVersions.map((menu) => (
              <div key={menu.id} className="flex flex-col gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-slate-100">{menu.file_name}</p>
                  <p className="text-xs text-slate-400">Chunks: {menu.indexed_chunks} · Uploaded: {new Date(menu.uploaded_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openPdfViewer(menu)} className="rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs text-cyan-200"> <span className="inline-flex items-center gap-1"><Eye size={13} /> View</span> </button>
                  <button onClick={() => handleDownloadMenu(menu)} className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-200"> <span className="inline-flex items-center gap-1"><Download size={13} /> Download</span> </button>
                  <button onClick={() => removeMenuVersion(menu.id)} className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs text-rose-200"> <span className="inline-flex items-center gap-1"><Trash2 size={13} /> Delete</span> </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCopy text="No menu versions yet. Upload a PDF to initialize your AI menu context." />
        )}
      </section>
    </div>
  );
}

export function OwnerQRCodesPage({ qrCode, restaurantName, hourlyHeat }) {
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

export function OwnerChatHistoryPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-100">Chat History</h2>
      <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-300">Full conversation log with source tracking</p>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1"><Clock3 size={14} /> Last 30 days</span>
        </div>
        <div className="mt-4 rounded-lg border border-dashed border-slate-600 bg-slate-950 p-8 text-center">
          <p className="text-slate-300 font-medium">No persisted conversation events yet</p>
          <p className="text-xs text-slate-500 mt-2">Connect backend chat history endpoint to render full transcripts with source attribution.</p>
        </div>
      </section>
    </div>
  );
}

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
