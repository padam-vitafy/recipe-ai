import { useLoginMutation, useProfileQuery } from '../services/auth.service';
import { clearAuthToken, getAuthToken, setAuthToken } from '../utils/auth-token';

export function useAuth() {
  const token = getAuthToken();
  const loginMutation = useLoginMutation();
  const profileQuery = useProfileQuery(Boolean(token));

  async function login(email, password) {
    const result = await loginMutation.mutateAsync({ email, password });
    setAuthToken(result.access_token);
    await profileQuery.refetch();
    return result;
  }

  function logout() {
    clearAuthToken();
    window.location.reload();
  }

  const role = profileQuery.data?.role || null;

  return {
    token,
    role,
    user: profileQuery.data || null,
    loading: loginMutation.isPending || profileQuery.isLoading,
    error: loginMutation.error?.message || profileQuery.error?.message || null,
    isAuthenticated: Boolean(token && profileQuery.data),
    login,
    logout,
  };
}
