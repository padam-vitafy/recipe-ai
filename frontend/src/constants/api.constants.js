export const API_ROUTES = {
  auth: {
    login: '/api/auth/login',
    me: '/api/auth/me',
  },
  admin: {
    restaurants: '/api/admin/restaurants',
    stats: '/api/admin/stats',
  },
  owner: {
    upload: '/upload',
    restaurant: (restaurantId) => `/restaurant/${restaurantId}`,
    updateRestaurant: (restaurantId) => `/restaurant/${restaurantId}/update`,
    analytics: (restaurantId) => `/analytics/${restaurantId}`,
    qr: (restaurantId) => `/qr/${restaurantId}`,
  },
  chat: {
    info: (restaurantId) => `/chat/${restaurantId}/info`,
    send: (restaurantId) => `/chat/${restaurantId}`,
  },
};
