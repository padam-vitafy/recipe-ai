import apiService from '../lib/api-service';
import { API_ROUTES } from '../constants/api.constants';

export async function loginUser(email, password) {
  const response = await apiService.post(API_ROUTES.auth.login, { email, password });
  return response.data;
}

export async function getMyProfile() {
  const response = await apiService.get(API_ROUTES.auth.me);
  return response.data;
}
