import { Download, Eye, Plus, Trash2, Upload } from 'lucide-react';
import { EmptyCopy } from '../OwnerShared';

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
