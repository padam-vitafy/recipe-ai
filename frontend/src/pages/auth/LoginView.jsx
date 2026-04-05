import { Lock, Mail } from 'lucide-react';
import { useState } from 'react';

export default function LoginView({ onLogin, loading, error }) {
  const [email, setEmail] = useState('admin@menumind.app');
  const [password, setPassword] = useState('Admin@123');
  const [showQuickLogin, setShowQuickLogin] = useState(false);

  const quickUsers = [
    { label: 'Admin', email: 'admin@menumind.app', password: 'Admin@123' },
    { label: 'Owner', email: 'owner@menumind.app', password: 'Owner@123' },
  ];

  const submit = async (event) => {
    event.preventDefault();
    await onLogin(email, password);
  };

  const loginAs = async (account) => {
    setShowQuickLogin(false);
    setEmail(account.email);
    setPassword(account.password);
    await onLogin(account.email, account.password);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#0f172a_0%,#020617_60%)] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-slate-900/80 backdrop-blur-xl p-8 shadow-2xl">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-400 font-semibold">MenuMind Platform</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Secure Sign In</h1>
          <p className="mt-2 text-sm text-slate-400">Access your owner or admin workspace.</p>
          <div className="relative mt-4 inline-block">
            <button
              type="button"
              onClick={() => setShowQuickLogin((value) => !value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:bg-slate-900 transition-colors"
            >
              Quick Login Now
            </button>

            {showQuickLogin && (
              <div className="absolute left-0 top-12 z-20 w-56 rounded-xl border border-slate-700 bg-slate-950 p-2 shadow-2xl">
                <p className="px-2 py-1 text-[11px] uppercase tracking-wider text-slate-500">Select account</p>
                {quickUsers.map((account) => (
                  <button
                    key={account.label}
                    type="button"
                    onClick={() => loginAs(account)}
                    disabled={loading}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    {account.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Email</span>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3">
              <Mail size={16} className="text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent py-3 text-sm outline-none"
                placeholder="you@company.com"
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Password</span>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3">
              <Lock size={16} className="text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent py-3 text-sm outline-none"
                placeholder="••••••••"
                required
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 hover:bg-emerald-400 transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-xs text-slate-500">Demo accounts are available via Quick Login.</p>
      </div>
    </div>
  );
}
