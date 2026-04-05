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
