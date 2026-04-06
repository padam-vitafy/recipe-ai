import { BarChart3, Building2, Eye, Home, LogOut, Settings, TrendingUp, Wallet, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import {
  useResetRestaurantMutation,
  useUpdateRestaurantOwnerMutation,
  useUpdateRestaurantStatusMutation,
} from '../../services/admin.service';

// Reusable Modal Component
function Modal({ isOpen, title, children, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default function AdminView({ onLogout, user }) {
  const fallbackRestaurants = [
    {
      id: '1',
      name: 'Namaste Kitchen',
      chats: 342,
      color: '#f59e0b',
      created: '2025-03-01',
      status: 'active',
      owner_id: 'u-owner-1',
    },
    {
      id: '2',
      name: 'Spice Route',
      chats: 156,
      color: '#ef4444',
      created: '2025-02-15',
      status: 'active',
      owner_id: 'u-owner-2',
    },
    {
      id: '3',
      name: 'The Golden Fork',
      chats: 89,
      color: '#8b5cf6',
      created: '2025-02-01',
      status: 'active',
      owner_id: 'u-owner-3',
    },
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
          owner_id: r.owner_id,
        }))
      : fallbackRestaurants;

  const updateStatusMutation = useUpdateRestaurantStatusMutation();
  const updateOwnerMutation = useUpdateRestaurantOwnerMutation();
  const resetRestaurantMutation = useResetRestaurantMutation();

  // Modal states
  const [statusModal, setStatusModal] = useState({ isOpen: false, restaurant: null, nextStatus: null });
  const [reassignModal, setReassignModal] = useState({ isOpen: false, restaurant: null, newOwner: '' });
  const [resetModal, setResetModal] = useState({ isOpen: false, restaurant: null });

  const handleToggleStatus = async (restaurant) => {
    const nextStatus = restaurant.status === 'active' ? 'suspended' : 'active';
    setStatusModal({ isOpen: true, restaurant, nextStatus });
  };

  const confirmStatusChange = async () => {
    if (!statusModal.restaurant) return;
    await updateStatusMutation.mutateAsync({
      restaurantId: statusModal.restaurant.id,
      status: statusModal.nextStatus,
    });
    setStatusModal({ isOpen: false, restaurant: null, nextStatus: null });
  };

  const handleReassignOwner = async (restaurant) => {
    setReassignModal({ isOpen: true, restaurant, newOwner: restaurant.owner_id || '' });
  };

  const confirmReassign = async () => {
    if (!reassignModal.restaurant || !reassignModal.newOwner.trim()) return;
    await updateOwnerMutation.mutateAsync({
      restaurantId: reassignModal.restaurant.id,
      ownerId: reassignModal.newOwner.trim(),
    });
    setReassignModal({ isOpen: false, restaurant: null, newOwner: '' });
  };

  const handleResetRestaurant = async (restaurant) => {
    setResetModal({ isOpen: true, restaurant });
  };

  const confirmReset = async () => {
    if (!resetModal.restaurant) return;
    await resetRestaurantMutation.mutateAsync({
      restaurantId: resetModal.restaurant.id,
      resetMenu: true,
      resetAnalytics: true,
    });
    setResetModal({ isOpen: false, restaurant: null });
  };

  const [activeMenu, setActiveMenu] = useState('overview');

  const menuItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', icon: Home },
      { id: 'restaurants', label: 'Restaurants', icon: Building2 },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'billing', label: 'Billing', icon: Wallet },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex">
      <aside className="w-72 border-r border-slate-800 bg-slate-950/95 backdrop-blur-xl p-6 flex flex-col">
        <div className="mb-8">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-bold text-lg mb-3">M</div>
          <h1 className="text-xl font-bold tracking-tight">MenuMind Portal</h1>
          <p className="text-sm text-slate-400">Admin Workspace</p>
          <p className="text-xs text-slate-500 mt-2">{user?.email}</p>
        </div>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${
                  active
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onLogout}
          className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-rose-500/90 hover:bg-rose-500 transition-colors text-sm font-semibold"
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main className="flex-1 p-6 lg:p-10 overflow-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight capitalize">{activeMenu}</h2>
          <p className="text-slate-400 mt-1">
            {activeMenu === 'overview' && 'High-level platform metrics and recent changes.'}
            {activeMenu === 'restaurants' && 'Manage restaurant accounts and operational status.'}
            {activeMenu === 'analytics' && 'Track platform engagement and usage patterns.'}
            {activeMenu === 'billing' && 'Monitor revenue and plan-level billing health.'}
            {activeMenu === 'settings' && 'Configure platform-level preferences and controls.'}
          </p>
        </header>

        {(activeMenu === 'overview' || activeMenu === 'analytics' || activeMenu === 'billing') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
        )}

        {(activeMenu === 'overview' || activeMenu === 'restaurants') && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h3 className="text-xl font-bold tracking-tight">Restaurant Directory</h3>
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
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            r.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{r.chats}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{r.created}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleToggleStatus(r)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700"
                          >
                            {r.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleReassignOwner(r)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700"
                          >
                            Reassign
                          </button>
                          <button
                            onClick={() => handleResetRestaurant(r)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/80 hover:bg-rose-500"
                          >
                            Reset
                          </button>
                          <button className="text-slate-400 hover:text-slate-200 transition-colors p-2">
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMenu === 'settings' && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold">Portal Settings</h3>
            <p className="mt-2 text-sm text-slate-400">Settings management module can be connected next (security policy, audit controls, environment toggles).</p>
          </div>
        )}
      </main>

      {/* Status Change Modal */}
      <Modal
        isOpen={statusModal.isOpen}
        title={`Change Restaurant Status`}
        onClose={() => setStatusModal({ isOpen: false, restaurant: null, nextStatus: null })}
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            <span className="font-medium">{statusModal.restaurant?.name}</span>
          </p>
          <p className="text-sm text-slate-400">
            Current status: <span className="font-medium capitalize">{statusModal.restaurant?.status}</span>
          </p>
          <p className="text-sm text-slate-400">
            Change to: <span className="font-medium capitalize">{statusModal.nextStatus}</span>
          </p>
          {statusModal.nextStatus === 'suspended' && (
            <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
              <p className="text-xs text-rose-300">⚠️ This restaurant will be immediately locked for customers.</p>
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setStatusModal({ isOpen: false, restaurant: null, nextStatus: null })}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={confirmStatusChange}
              className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                statusModal.nextStatus === 'suspended'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              Confirm Change
            </button>
          </div>
        </div>
      </Modal>

      {/* Reassign Owner Modal */}
      <Modal
        isOpen={reassignModal.isOpen}
        title="Reassign Restaurant Owner"
        onClose={() => setReassignModal({ isOpen: false, restaurant: null, newOwner: '' })}
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            <span className="font-medium">{reassignModal.restaurant?.name}</span>
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">New Owner ID</label>
            <input
              type="text"
              value={reassignModal.newOwner}
              onChange={(e) => setReassignModal({ ...reassignModal, newOwner: e.target.value })}
              placeholder="Enter owner ID (e.g., u-owner-123)"
              className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <p className="text-xs text-slate-500">Current owner: <span className="text-slate-400">{reassignModal.restaurant?.owner_id}</span></p>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setReassignModal({ isOpen: false, restaurant: null, newOwner: '' })}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={confirmReassign}
              disabled={!reassignModal.newOwner.trim()}
              className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-colors"
            >
              Reassign
            </button>
          </div>
        </div>
      </Modal>

      {/* Reset Restaurant Modal */}
      <Modal
        isOpen={resetModal.isOpen}
        title="Reset Restaurant Data"
        onClose={() => setResetModal({ isOpen: false, restaurant: null })}
      >
        <div className="space-y-4">
          <p className="text-slate-300">
            <span className="font-medium">{resetModal.restaurant?.name}</span>
          </p>
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-sm text-amber-300 font-medium">⚠️ This action cannot be undone.</p>
            <p className="text-xs text-amber-200 mt-2">This will permanently:</p>
            <ul className="text-xs text-amber-200 mt-2 space-y-1 ml-4">
              <li>• Delete all menu versions</li>
              <li>• Reset chat analytics to zero</li>
              <li>• Clear QR scan history</li>
            </ul>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setResetModal({ isOpen: false, restaurant: null })}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={confirmReset}
              className="flex-1 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium transition-colors"
            >
              Reset Data
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
