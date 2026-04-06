import { API_ROUTES } from '../constants/api.constants';
import apiService, { API_BASE } from '../lib/api-service';

export async function uploadMenu(file, name, accentColor, restaurantId = null) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  formData.append('accent_color', accentColor);

  const route = restaurantId
    ? API_ROUTES.owner.uploadMenuToRestaurant(restaurantId)
    : API_ROUTES.owner.upload;

  const response = await apiService.post(route, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function uploadMenuToRestaurant(restaurantId, file, name, accentColor) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  formData.append('accent_color', accentColor);

  const response = await apiService.post(API_ROUTES.owner.uploadMenuToRestaurant(restaurantId), formData, {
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

export async function getOwnerRestaurants() {
  const response = await apiService.get(API_ROUTES.owner.restaurants);
  return response.data;
}

export async function getOwnerLimits() {
  const response = await apiService.get(API_ROUTES.owner.limits);
  return response.data;
}

export async function updateRestaurant(restaurantId, name, accentColor) {
  const response = await apiService.post(API_ROUTES.owner.updateRestaurant(restaurantId), {
    name,
    accent_color: accentColor,
  });
  return response.data;
}

export async function createRestaurant(name, accentColor) {
  const response = await apiService.post(API_ROUTES.owner.restaurants, {
    name,
    accent_color: accentColor,
  });
  return response.data;
}

export async function deleteRestaurant(restaurantId) {
  const response = await apiService.delete(API_ROUTES.owner.deleteRestaurant(restaurantId));
  return response.data;
}

export async function getRestaurantAnalytics(restaurantId) {
  const response = await apiService.get(API_ROUTES.owner.analytics(restaurantId));
  return response.data;
}

export async function getRestaurantMenus(restaurantId) {
  const response = await apiService.get(API_ROUTES.owner.menus(restaurantId));
  return response.data;
}

export async function deleteMenuVersion(restaurantId, menuId) {
  const response = await apiService.delete(API_ROUTES.owner.deleteMenuVersion(restaurantId, menuId));
  return response.data;
}

export async function getMenuPdfBlob(restaurantId, menuId) {
  const response = await apiService.get(API_ROUTES.owner.downloadMenu(restaurantId, menuId), {
    responseType: 'blob',
  });
  return response.data;
}

export async function downloadMenuPdfBlob(restaurantId, menuId) {
  const blob = await getMenuPdfBlob(restaurantId, menuId);
  return blob;
}

export function getRestaurantQrUrl(restaurantId) {
  return `${API_BASE}${API_ROUTES.owner.qr(restaurantId)}`;
}
