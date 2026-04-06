import { useEffect, useMemo, useState } from 'react';
import {
  buildRestaurantQrUrl,
  ownerQueryKeys,
  useCreateRestaurantMutation,
  useDeleteMenuVersionMutation,
  useDeleteRestaurantMutation,
  useOwnerLimitsQuery,
  useOwnerDashboardQuery,
  useOwnerRestaurantsQuery,
  useRestaurantMenusQuery,
  useUpdateRestaurantMutation,
  useUploadMenuMutation,
} from '../services/owner.service';
import { useQueryClient } from '@tanstack/react-query';

export function useRestaurantPortal(initialRestaurantId = null) {
  const [restaurantId, setRestaurantId] = useState(initialRestaurantId);
  const [indexedChunks, setIndexedChunks] = useState(0);
  const [ragReady, setRagReady] = useState(false);
  const queryClient = useQueryClient();
  const ownerRestaurantsQuery = useOwnerRestaurantsQuery();
  const ownerLimitsQuery = useOwnerLimitsQuery();
  const ownerDashboardQuery = useOwnerDashboardQuery(restaurantId);
  const ownerMenusQuery = useRestaurantMenusQuery(restaurantId);
  const uploadMenuMutation = useUploadMenuMutation();
  const createRestaurantMutation = useCreateRestaurantMutation();
  const updateRestaurantMutation = useUpdateRestaurantMutation();
  const deleteMenuVersionMutation = useDeleteMenuVersionMutation();
  const deleteRestaurantMutation = useDeleteRestaurantMutation();

  useEffect(() => {
    if (!restaurantId && ownerRestaurantsQuery.data?.length) {
      setRestaurantId(ownerRestaurantsQuery.data[0].id);
    }
  }, [restaurantId, ownerRestaurantsQuery.data]);

  const qrCode = useMemo(
    () => (restaurantId ? buildRestaurantQrUrl(restaurantId) : null),
    [restaurantId]
  );

  const restaurant = ownerDashboardQuery.data?.restaurant || null;
  const analytics = ownerDashboardQuery.data?.analytics || null;
  const ownerRestaurants = ownerRestaurantsQuery.data || [];
  const menuVersions = ownerMenusQuery.data || [];
  const limits = ownerLimitsQuery.data || null;

  async function uploadMenu(file, name, accentColor) {
    try {
      const data = await uploadMenuMutation.mutateAsync({
        file,
        name,
        accentColor,
        restaurantId,
      });
      setRestaurantId(data.id || restaurantId);
      setIndexedChunks(data.indexed_chunks || 0);
      setRagReady(Boolean(data.rag_ready));
      await ownerRestaurantsQuery.refetch();
      await ownerMenusQuery.refetch();
      await ownerDashboardQuery.refetch();
      return {
        success: true,
        id: data.id || restaurantId,
        indexedChunks: data.indexed_chunks || 0,
        ragReady: Boolean(data.rag_ready),
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async function updateRestaurant(name, accentColor) {
    if (!restaurantId) return { success: false, error: 'Restaurant not initialized' };

    try {
      await updateRestaurantMutation.mutateAsync({
        restaurantId,
        name,
        accentColor,
      });
      await ownerDashboardQuery.refetch();
      await ownerRestaurantsQuery.refetch();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async function removeMenuVersion(menuId) {
    if (!restaurantId) return { success: false, error: 'Restaurant not initialized' };
    try {
      await deleteMenuVersionMutation.mutateAsync({ restaurantId, menuId });
      await ownerMenusQuery.refetch();
      await queryClient.invalidateQueries({ queryKey: ownerQueryKeys.dashboard(restaurantId) });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async function createRestaurant(name, accentColor) {
    try {
      const data = await createRestaurantMutation.mutateAsync({ name, accentColor });
      setRestaurantId(data.id);
      await ownerRestaurantsQuery.refetch();
      await ownerLimitsQuery.refetch();
      await ownerDashboardQuery.refetch();
      await ownerMenusQuery.refetch();
      return { success: true, restaurant: data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async function deleteRestaurant(restaurantIdToDelete) {
    try {
      await deleteRestaurantMutation.mutateAsync(restaurantIdToDelete);
      await ownerRestaurantsQuery.refetch();
      await ownerLimitsQuery.refetch();
      if (restaurantId === restaurantIdToDelete) {
        const nextRestaurants = (ownerRestaurantsQuery.data || []).filter(
          (restaurant) => restaurant.id !== restaurantIdToDelete
        );
        const nextRestaurant = nextRestaurants[0] || null;
        setRestaurantId(nextRestaurant?.id || null);
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  const error =
    ownerDashboardQuery.error?.message ||
    ownerRestaurantsQuery.error?.message ||
    ownerLimitsQuery.error?.message ||
    ownerMenusQuery.error?.message ||
    uploadMenuMutation.error?.message ||
    createRestaurantMutation.error?.message ||
    updateRestaurantMutation.error?.message ||
    deleteMenuVersionMutation.error?.message ||
    deleteRestaurantMutation.error?.message ||
    null;

  return {
    restaurantId,
    setRestaurantId,
    ownerRestaurants,
    restaurant,
    analytics,
    menuVersions,
    limits,
    qrCode,
    ragReady,
    indexedChunks,
    loading: ownerDashboardQuery.isLoading || ownerRestaurantsQuery.isLoading || ownerLimitsQuery.isLoading,
    uploading: uploadMenuMutation.isPending,
    error,
    uploadMenu,
    createRestaurant,
    deleteRestaurant,
    updateRestaurant,
    removeMenuVersion,
  };
}
