import AdminView from './admin/AdminView';
import OwnerView from './owner/OwnerView';
import LoginView from './auth/LoginView';
import { useAuth } from '../hooks/useAuth';

export default function MenuMindUI() {
  const { isAuthenticated, role, user, loading, error, login, logout } = useAuth();

  if (!isAuthenticated) {
    return <LoginView onLogin={login} loading={loading} error={error} />;
  }

  const canAccessAdmin = role === 'admin';
  const canAccessOwner = role === 'owner' || role === 'admin';

  if (canAccessAdmin) {
    return <AdminView onLogout={logout} user={user} />;
  }

  if (canAccessOwner) {
    return <OwnerView onLogout={logout} user={user} />;
  }

  if (role === 'customer') {
    logout();
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="text-sm text-slate-300">Your account has no dashboard role assigned.</p>
        <button
          onClick={logout}
          className="mt-4 rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
