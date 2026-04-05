import React, { useState, useRef, useEffect } from 'react';
import { Upload, QrCode, Download, Settings, LogOut, TrendingUp, Eye, Send, RefreshCw } from 'lucide-react';
import { useAdminData } from '../hooks/useAdminData';
import { useRestaurantPortal } from '../hooks/useRestaurantPortal';
import { useCustomerChat } from '../hooks/useCustomerChat';

// ============================================================================
// ADMIN DASHBOARD
// ============================================================================

const AdminDashboard = () => {
  const fallbackRestaurants = [
    { id: '1', name: 'Namaste Kitchen', chats: 342, color: '#f59e0b', created: '2025-03-01', status: 'active' },
    { id: '2', name: 'Spice Route', chats: 156, color: '#ef4444', created: '2025-02-15', status: 'active' },
    { id: '3', name: 'The Golden Fork', chats: 89, color: '#8b5cf6', created: '2025-02-01', status: 'active' },
  ];

  const { restaurants: apiRestaurants, stats, loading } = useAdminData();

  const restaurants =
    apiRestaurants.length > 0
      ? apiRestaurants.map((r) => ({
          id: r.id,
          name: r.name,
          chats: r.chat_count,
          color: r.accent_color,
          created: new Date(r.created_at).toLocaleDateString(),
          status: r.status,
        }))
      : fallbackRestaurants;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-bold text-lg">M</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">MenuMind</h1>
              <p className="text-xs text-slate-400">Admin Control</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-sm font-medium">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/20 to-transparent rounded-full -mr-8 -mt-8 blur-2xl"></div>
            <div className="relative z-10">
              <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Active Restaurants</p>
              <h2 className="text-4xl font-bold mb-4">{stats?.active_restaurants ?? 3}</h2>
              <p className="text-slate-500 text-sm flex items-center gap-1">
                <TrendingUp size={14} className="text-green-500" /> +2 this month
              </p>
            </div>
          </div>

          <div className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/20 to-transparent rounded-full -mr-8 -mt-8 blur-2xl"></div>
            <div className="relative z-10">
              <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Total Chats</p>
              <h2 className="text-4xl font-bold mb-4">{stats?.total_chats ?? 587}</h2>
              <p className="text-slate-500 text-sm">This week</p>
            </div>
          </div>

          <div className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/20 to-transparent rounded-full -mr-8 -mt-8 blur-2xl"></div>
            <div className="relative z-10">
              <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Revenue</p>
              <h2 className="text-4xl font-bold mb-4">${stats?.revenue ?? 45}</h2>
              <p className="text-slate-500 text-sm">From subscriptions</p>
            </div>
          </div>
        </div>

        {/* Restaurants Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h3 className="text-xl font-bold tracking-tight">Restaurants</h3>
            {loading && <p className="text-sm text-slate-400 mt-2">Loading live data...</p>}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-950 border-b border-slate-800">
                <tr className="text-sm text-slate-400 font-medium uppercase tracking-wider">
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Chats This Week</th>
                  <th className="px-6 py-4 text-left">Created</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: r.color }}></div>
                        <span className="font-medium">{r.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">Active</span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{r.chats}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{r.created}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-slate-400 hover:text-slate-200 transition-colors p-2">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// RESTAURANT OWNER DASHBOARD
// ============================================================================

const RestaurantDashboard = () => {
  const [menuUploaded, setMenuUploaded] = useState(false);
  const [restaurantName, setRestaurantName] = useState('My Restaurant');
  const [accentColor, setAccentColor] = useState('#16a34a');
  const fileInputRef = useRef(null);

  const {
    restaurant,
    analytics,
    qrCode,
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
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{restaurantName}</h1>
            <p className="text-sm text-slate-500">MenuMind Owner Portal</p>
          </div>
          <button className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors font-medium text-sm flex items-center gap-2">
            <Settings size={16} /> Settings
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Upload Section */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Upload Menu</h2>
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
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
                  <p className="text-sm text-emerald-700 mb-4">Your QR code is ready to share</p>
                  <button
                    onClick={() => setMenuUploaded(false)}
                    className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                  >
                    Upload new menu
                  </button>
                </div>
              )}
            </div>

            {/* Stats */}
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

          {/* Sidebar - QR Code */}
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
                    /chat/{restaurant?.id || 'new-restaurant'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CUSTOMER CHAT INTERFACE
// ============================================================================

const CustomerChat = () => {
  const {
    messages,
    restaurantInfo,
    loading,
    error,
    sendMessage,
  } = useCustomerChat('1');
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const accentColor = restaurantInfo?.accent_color || '#f59e0b';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput('');
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full" style={{ backgroundColor: accentColor }}></div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white truncate">{restaurantInfo?.name || 'MenuMind Restaurant'}</h1>
            <p className="text-xs text-slate-400">Ask about our menu</p>
          </div>
        </div>
        <button className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-300">
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-xs sm:max-w-md rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.type === 'user'
                  ? 'bg-gradient-to-br from-slate-700 to-slate-600 text-white rounded-br-none'
                  : 'bg-slate-700/50 text-slate-100 rounded-bl-none border border-slate-600'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-700/50 border border-slate-600 rounded-2xl rounded-bl-none px-4 py-3 flex gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about the menu..."
            className="flex-1 bg-slate-700/50 border border-slate-600 rounded-full px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all disabled:opacity-50"
            style={{ backgroundColor: accentColor }}
          >
            <Send size={18} className="text-white" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">Powered by MenuMind</p>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// MAIN APP - ROUTER
// ============================================================================

export default function MenuMindUI() {
  const [currentView, setCurrentView] = useState('customer'); // 'admin', 'owner', 'customer'

  return (
    <div>
      {/* Debug Navigation - Remove in production */}
      <div className="fixed bottom-4 left-4 z-[9999] flex gap-2 bg-black/80 p-3 rounded-lg">
        <button
          onClick={() => setCurrentView('admin')}
          className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
            currentView === 'admin' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
          }`}
        >
          Admin
        </button>
        <button
          onClick={() => setCurrentView('owner')}
          className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
            currentView === 'owner' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
          }`}
        >
          Owner
        </button>
        <button
          onClick={() => setCurrentView('customer')}
          className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
            currentView === 'customer' ? 'bg-amber-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
          }`}
        >
          Customer
        </button>
      </div>

      {currentView === 'admin' && <AdminDashboard />}
      {currentView === 'owner' && <RestaurantDashboard />}
      {currentView === 'customer' && <CustomerChat />}
    </div>
  );
}
