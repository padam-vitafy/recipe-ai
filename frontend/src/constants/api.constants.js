export const API_ROUTES = {
  auth: {
    login: '/api/auth/login',
    me: '/api/auth/me',
  },
  admin: {
    restaurants: '/api/admin/restaurants',
    stats: '/api/admin/stats',
    updateRestaurantStatus: (restaurantId) => `/api/admin/restaurant/${restaurantId}/status`,
    updateRestaurantOwner: (restaurantId) => `/api/admin/restaurant/${restaurantId}/owner`,
    resetRestaurant: (restaurantId) => `/api/admin/restaurant/${restaurantId}/reset`,
  },
  owner: {
    upload: '/upload',
    restaurants: '/owner/restaurants',
    limits: '/owner/limits',
    deleteRestaurant: (restaurantId) => `/owner/restaurants/${restaurantId}`,
    restaurant: (restaurantId) => `/restaurant/${restaurantId}`,
    uploadMenuToRestaurant: (restaurantId) => `/owner/restaurants/${restaurantId}/menus/upload`,
    updateRestaurant: (restaurantId) => `/restaurant/${restaurantId}/update`,
    analytics: (restaurantId) => `/analytics/${restaurantId}`,
    qr: (restaurantId) => `/qr/${restaurantId}`,
    menus: (restaurantId) => `/owner/restaurants/${restaurantId}/menus`,
    deleteMenuVersion: (restaurantId, menuId) => `/owner/restaurants/${restaurantId}/menus/${menuId}`,
    downloadMenu: (restaurantId, menuId) => `/owner/restaurants/${restaurantId}/menus/${menuId}/download`,
  },
  chat: {
    info: (restaurantId) => `/api/chat/${restaurantId}/info`,
    send: (restaurantId) => `/api/chat/${restaurantId}`,
    scan: (restaurantId) => `/api/chat/${restaurantId}/scan`,
  },
};
