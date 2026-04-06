import { Bot, Settings, Trash2, Users } from 'lucide-react';

export function OwnerShell({
  navItems,
  activePage,
  onChangePage,
  restaurantLabel,
  ownerRestaurants,
  menuUploaded,
  restaurantId,
  onRestaurantChange,
  onDeleteRestaurant,
  onLogout,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#0a1117] text-slate-200">
      <div className="flex min-h-screen">
        <aside className="hidden md:flex w-72 shrink-0 flex-col border-r border-slate-800 bg-[#0c141d] px-4 py-6">
          <div className="px-2">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/70">Owner Suite</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-100">MenuMind</h1>
            <p className="mt-1 text-xs text-slate-500">Editorial dark operations console</p>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onChangePage(item.key)}
                  className={`w-full rounded-xl px-3 py-2.5 text-left transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/10 text-slate-100 border border-cyan-400/30'
                      : 'border border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-sm font-medium">
                    <Icon size={16} /> {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3">
            <button
              onClick={onDeleteRestaurant}
              disabled={!restaurantId}
              className="w-full rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200 disabled:opacity-40"
            >
              <span className="inline-flex items-center gap-1"><Trash2 size={14} /> Delete restaurant</span>
            </button>
            <button
              onClick={onLogout}
              className="w-full rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-white"
            >
              <span className="inline-flex items-center gap-1"><Settings size={14} /> Logout</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 px-4 py-4 md:px-8 md:py-6">
          <header className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-cyan-300/70">Restaurant Workspace</p>
                <h2 className="text-2xl font-semibold text-slate-100">{restaurantLabel}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">
                  <Users size={13} /> {ownerRestaurants.length} location(s)
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">
                  <Bot size={13} /> {menuUploaded ? 'RAG active' : 'RAG pending'}
                </span>
                {ownerRestaurants.length > 0 && (
                  <select
                    value={restaurantId || ''}
                    onChange={(event) => onRestaurantChange(event.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
                  >
                    {ownerRestaurants.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
            <div className="mt-4 flex gap-2 overflow-x-auto md:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.key;
                return (
                  <button
                    key={`mobile-${item.key}`}
                    onClick={() => onChangePage(item.key)}
                    className={`shrink-0 rounded-lg px-3 py-2 text-xs ${
                      active ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/30' : 'bg-slate-950 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1"><Icon size={13} /> {item.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
