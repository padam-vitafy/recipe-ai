import { useMutation, useQuery } from '@tanstack/react-query';
import {
  getRestaurant,
  getRestaurantAnalytics,
  getRestaurantQrUrl,
  updateRestaurant,
  uploadMenu,
} from '../api/owner.api';

export const ownerQueryKeys = {
  all: ['owner'],
  dashboard: (restaurantId) => [...ownerQueryKeys.all, 'dashboard', restaurantId],
};

export function useOwnerDashboardQuery(restaurantId) {
  return useQuery({
    queryKey: ownerQueryKeys.dashboard(restaurantId),
    queryFn: async () => {
      const [restaurant, analytics] = await Promise.all([
        getRestaurant(restaurantId),
        getRestaurantAnalytics(restaurantId),
      ]);

      return {
        restaurant,
        analytics,
        qrCode: getRestaurantQrUrl(restaurantId),
      };
    },
    enabled: Boolean(restaurantId),
    staleTime: 30_000,
  });
}

export function useUploadMenuMutation() {
  return useMutation({
    mutationFn: ({ file, name, accentColor }) => uploadMenu(file, name, accentColor),
    onError: (error) => {
      console.error('Upload menu failed:', error);
    },
  });
}

export function useUpdateRestaurantMutation() {
  return useMutation({
    mutationFn: ({ restaurantId, name, accentColor }) =>
      updateRestaurant(restaurantId, name, accentColor),
    onError: (error) => {
      console.error('Update restaurant failed:', error);
    },
  });
}

export function buildRestaurantQrUrl(restaurantId) {
  return getRestaurantQrUrl(restaurantId);
}
