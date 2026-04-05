import { Download, QrCode, Settings, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useRestaurantPortal } from '../../hooks/useRestaurantPortal';

export default function OwnerView({ onLogout }) {
  const [menuUploaded, setMenuUploaded] = useState(false);
  const [restaurantName, setRestaurantName] = useState('My Restaurant');
  const [accentColor, setAccentColor] = useState('#16a34a');
  const fileInputRef = useRef(null);

  const {
    restaurant,
    analytics,
    qrCode,
    ragReady,
    indexedChunks,
    uploading,
    error,
    uploadMenu,
    updateRestaurant,
  } = useRestaurantPortal();

  useEffect(() => {
    if (!restaurant) return;
    setRestaurantName(restaurant.name);
    setAccentColor(restaurant.accent_color);
    setMenuUploaded(Boolean(qrCode));
  }, [restaurant, qrCode]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await uploadMenu(file, restaurantName, accentColor);
    if (result.success) {
      setMenuUploaded(true);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{restaurantName}</h1>
            <p className="text-sm text-slate-500">MenuMind Owner Portal</p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors font-medium text-sm flex items-center gap-2"
          >
            <Settings size={16} /> Settings
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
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
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative border-2 border-dashed border-slate-300 rounded-xl p-12 text-center cursor-pointer hover:border-slate-400 hover:bg-slate-50/50 transition-all group"
                  >
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-100 to-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload size={32} className="text-emerald-600" />
                      </div>
                    </div>
                    <p className="text-lg font-semibold text-slate-900 mb-1">Drop your menu PDF here</p>
                    <p className="text-slate-500 text-sm">or click to browse</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      onChange={handleUpload}
                      disabled={uploading}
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
                  <p className="text-slate-600 text-sm font-medium mb-2">Popular Questions</p>
                  <h3 className="text-3xl font-bold text-slate-900">{analytics?.top_questions?.length ?? 0}</h3>
                  <p className="text-xs text-slate-500 mt-2">Top questions tracked</p>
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
    </div>
  );
}
