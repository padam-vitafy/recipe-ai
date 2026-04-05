import { API_ROUTES } from '../constants/api.constants';
import apiService, { API_BASE } from '../lib/api-service';

export async function uploadMenu(file, name, accentColor) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  formData.append('accent_color', accentColor);

  const response = await apiService.post(API_ROUTES.owner.upload, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function getRestaurant(restaurantId) {
  const response = await apiService.get(API_ROUTES.owner.restaurant(restaurantId));
  return response.data;
}

export async function updateRestaurant(restaurantId, name, accentColor) {
  const response = await apiService.post(API_ROUTES.owner.updateRestaurant(restaurantId), {
    name,
    accent_color: accentColor,
  });
  return response.data;
}

export async function getRestaurantAnalytics(restaurantId) {
  const response = await apiService.get(API_ROUTES.owner.analytics(restaurantId));
  return response.data;
}

export function getRestaurantQrUrl(restaurantId) {
  return `${API_BASE}${API_ROUTES.owner.qr(restaurantId)}`;
}
