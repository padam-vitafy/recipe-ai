import { Download, Plus, QrCode, Settings, Trash2, Upload, AlertCircle, Lock, Eye, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useRestaurantPortal } from '../../hooks/useRestaurantPortal';
import { downloadMenuPdfBlob, getMenuPdfBlob } from '../../api/owner.api';

export default function OwnerView({ onLogout }) {
  const [menuUploaded, setMenuUploaded] = useState(false);
  const [restaurantName, setRestaurantName] = useState('My Restaurant');
  const [accentColor, setAccentColor] = useState('#16a34a');
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [newRestaurantColor, setNewRestaurantColor] = useState('#16a34a');
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState(null);
  const [selectedPdfName, setSelectedPdfName] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const fileInputRef = useRef(null);

  const {
    restaurantId,
    setRestaurantId,
    ownerRestaurants,
    restaurant,
    analytics,
    menuVersions,
    limits,
    qrCode,
    ragReady,
    indexedChunks,
    uploading,
    error,
    uploadMenu,
    createRestaurant,
    deleteRestaurant,
    updateRestaurant,
    removeMenuVersion,
  } = useRestaurantPortal();

  useEffect(() => {
    if (!restaurant) {
      setMenuUploaded(false);
      return;
    }
    setRestaurantName(restaurant.name);
    setAccentColor(restaurant.accent_color);
    setMenuUploaded(Boolean(menuVersions?.length));
  }, [restaurant, menuVersions]);

  const limitsEnabled = limits?.limits_enabled ?? false;
  const restaurantCount = limits?.restaurant_count ?? ownerRestaurants.length;
  const maxRestaurants = limits?.max_restaurants ?? null;
  const maxMenuVersions = limits?.max_menu_versions ?? null;
  const restaurantLimitReached =
    limitsEnabled && maxRestaurants !== null && restaurantCount >= maxRestaurants;
  const menuLimitReached =
    limitsEnabled && maxMenuVersions !== null && menuVersions.length >= maxMenuVersions;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (menuLimitReached) {
      return;
    }

    const result = await uploadMenu(file, restaurantName, accentColor);
    if (result.success) {
      setMenuUploaded(true);
    }
  };

  const handleCreateRestaurant = async () => {
    if (!newRestaurantName.trim()) return;
    if (restaurantLimitReached) return;

    const result = await createRestaurant(newRestaurantName.trim(), newRestaurantColor);
    if (result.success) {
      setNewRestaurantName('');
      setNewRestaurantColor('#16a34a');
      setRestaurantName(result.restaurant.name);
      setAccentColor(result.restaurant.accent_color);
      setMenuUploaded(false);
    }
  };

  const handleDeleteRestaurant = async () => {
    if (!restaurantId) return;
    const confirmed = window.confirm('Delete this restaurant and its menu history?');
    if (!confirmed) return;

    const result = await deleteRestaurant(restaurantId);
    if (result.success) {
      setMenuUploaded(false);
    }
  };

  const handleNameBlur = async () => {
    if (!menuUploaded) return;
    await updateRestaurant(restaurantName, accentColor);
  };

  const handleColorChange = async (e) => {
    const newColor = e.target.value;
    setAccentColor(newColor);
    if (!menuUploaded) return;
    await updateRestaurant(restaurantName, newColor);
  };

  useEffect(() => {
    return () => {
      if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPdfUrl);
      }
    };
  }, [selectedPdfUrl]);

  const closePdfViewer = () => {
    if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selectedPdfUrl);
    }
    setPdfViewerOpen(false);
    setSelectedPdfUrl(null);
    setSelectedPdfName(null);
    setPdfError(null);
  };

  const openPdfViewer = async (menu) => {
    if (!restaurant?.id) return;
    setPdfError(null);
    setPdfLoading(true);
    setSelectedPdfName(menu.file_name);
    setPdfViewerOpen(true);

    try {
      const blob = await getMenuPdfBlob(restaurant.id, menu.id);
      const blobUrl = URL.createObjectURL(blob);
      if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPdfUrl);
      }
      setSelectedPdfUrl(blobUrl);
    } catch (err) {
      setPdfError(err.message || 'Unable to load PDF');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadMenu = async (menu) => {
    if (!restaurant?.id) return;
    try {
      const blob = await downloadMenuPdfBlob(restaurant.id, menu.id);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = menu.file_name || 'menu.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.alert(err.message || 'Download failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{restaurantName}</h1>
            <p className="text-sm text-slate-500">MenuMind Owner Portal</p>
          </div>
          <div className="flex items-center gap-3">
            {ownerRestaurants.length > 0 && (
              <select
                value={restaurantId || ''}
                onChange={(event) => setRestaurantId(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
              >
                {ownerRestaurants.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={handleDeleteRestaurant}
              disabled={!restaurantId}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={16} /> Delete
            </button>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors font-medium text-sm flex items-center gap-2"
          >
            <Settings size={16} /> Settings
          </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {limitsEnabled && (
          <div className="mb-8 rounded-lg border border-blue-200 bg-blue-50 px-6 py-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">Free Tier Limits</h3>
                  <p className="text-sm text-blue-800">
                    Restaurants: <span className="font-medium">{restaurantCount} of {maxRestaurants}</span> 
                    {' '} • Menu Uploads: <span className="font-medium">{menuVersions.length} of {maxMenuVersions}</span>
                  </p>
                  <p className="text-xs text-blue-700 mt-2">Upgrade to Premium for unlimited restaurants and menu versions</p>
                </div>
              </div>
              <button className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap ml-4">
                Upgrade
              </button>
            </div>
          </div>
        )}

        {restaurant?.status === 'suspended' && (
          <div className="mb-8 rounded-lg border border-amber-500 bg-amber-50 px-6 py-4">
            <div className="flex items-start gap-3">
              <Lock size={20} className="text-amber-700 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">🔒 Restaurant Locked by Admin</h3>
                <p className="text-sm text-amber-800 mb-2">Your restaurant has been temporarily suspended for review.</p>
                <p className="text-xs text-amber-700">Please contact MenuMind support for more information or to appeal this decision.</p>
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Upload Menu</h2>
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {uploading && (
                <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                  Processing PDF and training menu AI with RAG. This can take a few seconds...
                </div>
              )}

              {!menuUploaded ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                      type="text"
                      value={newRestaurantName}
                      onChange={(e) => setNewRestaurantName(e.target.value)}
                      className="rounded-lg border border-slate-300 px-4 py-3 text-sm"
                      placeholder="New restaurant name"
                    />
                    <input
                      type="color"
                      value={newRestaurantColor}
                      onChange={(e) => setNewRestaurantColor(e.target.value)}
                      className="h-12 w-full rounded-lg border border-slate-300 bg-white px-1 py-1"
                    />
                    <button
                      onClick={handleCreateRestaurant}
                      disabled={restaurantLimitReached}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Plus size={16} /> Create Restaurant
                    </button>
                    {restaurantLimitReached && (
                      <p className="col-span-full text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        Free tier limit reached: {maxRestaurants} restaurant{maxRestaurants === 1 ? '' : 's'} allowed.
                      </p>
                    )}
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all group ${
                      menuLimitReached
                        ? 'border-amber-200 bg-amber-50/40 cursor-not-allowed'
                        : 'border-slate-300 cursor-pointer hover:border-slate-400 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-100 to-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload size={32} className="text-emerald-600" />
                      </div>
                    </div>
                    <p className="text-lg font-semibold text-slate-900 mb-1">Drop your menu PDF here</p>
                    <p className="text-slate-500 text-sm">or click to browse</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Uploading will update the selected restaurant and create a new menu version.
                    </p>
                    {menuLimitReached && (
                      <p className="mt-3 text-xs text-amber-700">
                        Free tier limit reached: {maxMenuVersions} menu upload
                        {maxMenuVersions === 1 ? '' : 's'} allowed per restaurant.
                      </p>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={handleUpload}
                      disabled={uploading || menuLimitReached}
                      className="hidden"
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Restaurant Name</label>
                      <input
                        type="text"
                        value={restaurantName}
                        onChange={(e) => setRestaurantName(e.target.value)}
                        onBlur={handleNameBlur}
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        placeholder="Enter restaurant name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Brand Color</label>
                      <div className="flex items-center gap-4">
                        <div
                          className="w-16 h-16 rounded-lg cursor-pointer border-2 border-slate-300 hover:border-slate-400 transition-colors"
                          style={{ backgroundColor: accentColor }}
                          onClick={() => document.getElementById('colorPicker').click()}
                        ></div>
                        <input
                          id="colorPicker"
                          type="color"
                          value={accentColor}
                          onChange={handleColorChange}
                          className="hidden"
                        />
                        <span className="text-sm text-slate-600">{accentColor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <p className="font-semibold text-emerald-900 mb-2">Menu uploaded successfully!</p>
                  <p className="text-sm text-emerald-700 mb-2">Your QR code is ready to share</p>
                  <p className="text-xs text-emerald-800 mb-4">
                    {ragReady
                      ? `RAG ready: ${indexedChunks} menu chunks indexed for AI chat.`
                      : 'RAG warning: no readable text found in PDF. AI answers may be generic.'}
                  </p>
                  <button
                    onClick={() => setMenuUploaded(false)}
                    className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                  >
                    Upload new menu
                  </button>
                </div>
              )}
            </div>

            {menuUploaded && (
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
                  <p className="text-slate-600 text-sm font-medium mb-2">Total Chats</p>
                  <h3 className="text-3xl font-bold text-slate-900">{analytics?.total_chats ?? 0}</h3>
                  <p className="text-xs text-slate-500 mt-2">+12% this week</p>
                </div>
                <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
                  <p className="text-slate-600 text-sm font-medium mb-2">QR Scans</p>
                  <h3 className="text-3xl font-bold text-slate-900">{analytics?.qr_scans ?? 0}</h3>
                  <p className="text-xs text-slate-500 mt-2">Total scans tracked</p>
                </div>
                <div className="bg-white rounded-xl shadow border border-slate-200 p-6 col-span-2">
                  <p className="text-slate-600 text-sm font-medium mb-2">Popular Questions</p>
                  <h3 className="text-3xl font-bold text-slate-900">{analytics?.top_questions?.length ?? 0}</h3>
                  <p className="text-xs text-slate-500 mt-2">Top questions tracked</p>
                </div>
              </div>
            )}

            {menuUploaded && menuVersions.length > 0 && (
              <div className="mt-8 bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Menu Versions</h3>
                <div className="space-y-3">
                  {menuVersions.map((menu) => (
                    <div
                      key={menu.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{menu.file_name}</p>
                        <p className="text-xs text-slate-500">
                          Chunks: {menu.indexed_chunks} | Uploaded: {new Date(menu.uploaded_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openPdfViewer(menu)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          onClick={() => handleDownloadMenu(menu)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 transition-colors"
                        >
                          <Download size={14} /> Download
                        </button>
                        <button
                          onClick={() => removeMenuVersion(menu.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {menuUploaded && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sticky top-24">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <QrCode size={20} /> Your QR Code
                </h3>

                <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200">
                  {qrCode && (
                    <div className="w-full aspect-square bg-white rounded-lg flex items-center justify-center">
                      <img src={qrCode} alt="Restaurant QR code" className="w-full h-full object-contain rounded-lg" />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => {
                      if (!qrCode) return;
                      const link = document.createElement('a');
                      link.href = qrCode;
                      link.download = `${restaurantName.replace(/\s+/g, '-').toLowerCase()}-qr.png`;
                      link.click();
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg font-medium hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Download size={16} /> Download QR
                  </button>
                  <button className="w-full px-4 py-3 border border-slate-300 text-slate-900 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                    Print Label
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-xs text-slate-500 font-medium mb-2">Share URL:</p>
                  <div className="bg-slate-100 rounded-lg p-3 break-all text-xs text-slate-600 font-mono">
                    {`${window.location.origin}/chat/${restaurant?.id || 'new-restaurant'}`}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {pdfViewerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl h-5/6 rounded-2xl bg-white border border-slate-200 shadow-xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">{selectedPdfName}</h2>
              <button
                onClick={closePdfViewer}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-auto">
              {pdfLoading && (
                <div className="h-full flex items-center justify-center text-slate-600">Loading PDF...</div>
              )}
              {pdfError && !pdfLoading && (
                <div className="h-full flex items-center justify-center text-rose-600 px-6 text-center">{pdfError}</div>
              )}
              {selectedPdfUrl && !pdfLoading && !pdfError && (
                <iframe
                  src={selectedPdfUrl}
                  title={selectedPdfName}
                  className="w-full h-full border-none"
                />
              )}
            </div>
            <div className="border-t border-slate-200 px-6 py-4 flex gap-3 justify-end bg-slate-50 rounded-b-2xl">
              <button
                onClick={() => {
                  if (!selectedPdfUrl) return;
                  const link = document.createElement('a');
                  link.href = selectedPdfUrl;
                  link.download = selectedPdfName || 'menu.pdf';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-colors"
              >
                <Download size={16} /> Download
              </button>
              <button
                onClick={closePdfViewer}
                className="px-4 py-2 border border-slate-300 text-slate-900 rounded-lg font-medium hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
