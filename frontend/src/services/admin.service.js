import { useQuery } from '@tanstack/react-query';
import { getPlatformStats, getRestaurants } from '../api/admin.api';

export const adminQueryKeys = {
  all: ['admin'],
  dashboard: () => [...adminQueryKeys.all, 'dashboard'],
};

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: adminQueryKeys.dashboard(),
    queryFn: async () => {
      const [restaurants, stats] = await Promise.all([
        getRestaurants(),
        getPlatformStats(),
      ]);

      return { restaurants, stats };
    },
    staleTime: 30_000,
  });
}
