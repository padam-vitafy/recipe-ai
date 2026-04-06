import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getPlatformStats,
  getRestaurants,
  resetRestaurantData,
  updateRestaurantOwner,
  updateRestaurantStatus,
} from '../api/admin.api';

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

export function useUpdateRestaurantStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ restaurantId, status }) => updateRestaurantStatus(restaurantId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboard() });
    },
  });
}

export function useUpdateRestaurantOwnerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ restaurantId, ownerId }) => updateRestaurantOwner(restaurantId, ownerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboard() });
    },
  });
}

export function useResetRestaurantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ restaurantId, resetMenu, resetAnalytics }) =>
      resetRestaurantData(restaurantId, { resetMenu, resetAnalytics }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboard() });
    },
  });
}
