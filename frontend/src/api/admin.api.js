import { API_ROUTES } from '../constants/api.constants';
import apiService from '../lib/api-service';

export async function getRestaurants() {
  const response = await apiService.get(API_ROUTES.admin.restaurants);
  return response.data;
}

export async function getPlatformStats() {
  const response = await apiService.get(API_ROUTES.admin.stats);
  return response.data;
}

export async function updateRestaurantStatus(restaurantId, status) {
  const response = await apiService.patch(API_ROUTES.admin.updateRestaurantStatus(restaurantId), {
    status,
  });
  return response.data;
}

export async function updateRestaurantOwner(restaurantId, ownerId) {
  const response = await apiService.patch(API_ROUTES.admin.updateRestaurantOwner(restaurantId), {
    owner_id: ownerId,
  });
  return response.data;
}

export async function resetRestaurantData(restaurantId, { resetMenu = true, resetAnalytics = true } = {}) {
  const response = await apiService.post(API_ROUTES.admin.resetRestaurant(restaurantId), {
    reset_menu: resetMenu,
    reset_analytics: resetAnalytics,
  });
  return response.data;
}
