import { useMemo, useState } from 'react';
import {
  buildRestaurantQrUrl,
  useOwnerDashboardQuery,
  useUpdateRestaurantMutation,
  useUploadMenuMutation,
} from '../services/owner.service';

export function useRestaurantPortal(initialRestaurantId = null) {
  const [restaurantId, setRestaurantId] = useState(initialRestaurantId);
  const [indexedChunks, setIndexedChunks] = useState(0);
  const [ragReady, setRagReady] = useState(false);
  const ownerDashboardQuery = useOwnerDashboardQuery(restaurantId);
  const uploadMenuMutation = useUploadMenuMutation();
  const updateRestaurantMutation = useUpdateRestaurantMutation();

  const qrCode = useMemo(
    () => (restaurantId ? buildRestaurantQrUrl(restaurantId) : null),
    [restaurantId]
  );

  const restaurant = ownerDashboardQuery.data?.restaurant || null;
  const analytics = ownerDashboardQuery.data?.analytics || null;

  async function uploadMenu(file, name, accentColor) {
    try {
      const data = await uploadMenuMutation.mutateAsync({
        file,
        name,
        accentColor,
      });
      setRestaurantId(data.id);
      setIndexedChunks(data.indexed_chunks || 0);
      setRagReady(Boolean(data.rag_ready));
      return {
        success: true,
        id: data.id,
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
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  const error =
    ownerDashboardQuery.error?.message ||
    uploadMenuMutation.error?.message ||
    updateRestaurantMutation.error?.message ||
    null;

  return {
    restaurantId,
    restaurant,
    analytics,
    qrCode,
    ragReady,
    indexedChunks,
    loading: ownerDashboardQuery.isLoading,
    uploading: uploadMenuMutation.isPending,
    error,
    uploadMenu,
    updateRestaurant,
  };
}
