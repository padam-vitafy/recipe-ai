import { useMemo } from 'react';
import { useAdminDashboardQuery } from '../services/admin.service';

export function useAdminData() {
  const { data, isLoading, error } = useAdminDashboardQuery();

  const restaurants = useMemo(() => data?.restaurants || [], [data]);
  const stats = data?.stats || null;

  return {
    restaurants,
    stats,
    loading: isLoading,
    error: error?.message || null,
  };
}
