import { useMutation, useQuery } from '@tanstack/react-query';
import {
  createRestaurant,
  deleteMenuVersion,
  deleteRestaurant,
  getOwnerLimits,
  getOwnerRestaurants,
  getRestaurant,
  getRestaurantAnalytics,
  getRestaurantMenus,
  getRestaurantQrUrl,
  updateRestaurant,
  uploadMenu,
} from '../api/owner.api';

export const ownerQueryKeys = {
  all: ['owner'],
  restaurants: () => [...ownerQueryKeys.all, 'restaurants'],
  dashboard: (restaurantId) => [...ownerQueryKeys.all, 'dashboard', restaurantId],
  menus: (restaurantId) => [...ownerQueryKeys.all, 'menus', restaurantId],
};

export function useOwnerRestaurantsQuery() {
  return useQuery({
    queryKey: ownerQueryKeys.restaurants(),
    queryFn: async () => {
      const data = await getOwnerRestaurants();
      return data?.restaurants || [];
    },
    staleTime: 30_000,
  });
}

export function useOwnerLimitsQuery() {
  return useQuery({
    queryKey: [...ownerQueryKeys.all, 'limits'],
    queryFn: async () => {
      const data = await getOwnerLimits();
      return data || null;
    },
    staleTime: 30_000,
  });
}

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
    mutationFn: ({ file, name, accentColor, restaurantId = null }) =>
      uploadMenu(file, name, accentColor, restaurantId),
    onError: (error) => {
      console.error('Upload menu failed:', error);
    },
  });
}

export function useCreateRestaurantMutation() {
  return useMutation({
    mutationFn: ({ name, accentColor }) => createRestaurant(name, accentColor),
    onError: (error) => {
      console.error('Create restaurant failed:', error);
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

export function useRestaurantMenusQuery(restaurantId) {
  return useQuery({
    queryKey: ownerQueryKeys.menus(restaurantId),
    queryFn: async () => {
      const data = await getRestaurantMenus(restaurantId);
      return data?.menus || [];
    },
    enabled: Boolean(restaurantId),
    staleTime: 15_000,
  });
}

export function useDeleteMenuVersionMutation() {
  return useMutation({
    mutationFn: ({ restaurantId, menuId }) => deleteMenuVersion(restaurantId, menuId),
    onError: (error) => {
      console.error('Delete menu version failed:', error);
    },
  });
}

export function useDeleteRestaurantMutation() {
  return useMutation({
    mutationFn: (restaurantId) => deleteRestaurant(restaurantId),
    onError: (error) => {
      console.error('Delete restaurant failed:', error);
    },
  });
}

export function buildRestaurantQrUrl(restaurantId) {
  return getRestaurantQrUrl(restaurantId);
}
