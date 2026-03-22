import api from './api';

export const cartService = {
  getAllCarts: () => api.get('/api/carts'),
  getCartById: (cartId) => api.get(`/api/carts/${cartId}`),
  createCart: (cartData) => api.post('/api/carts', cartData),
  updateCart: (cartData) => api.put('/api/carts', cartData),
  deleteCart: (cartId) => api.delete(`/api/carts/${cartId}`),
  getAllOrders: () => api.get('/api/orders'),
  getOrderById: (orderId) => api.get(`/api/orders/${orderId}`),
  createOrder: (orderData) => api.post('/api/orders', orderData),
  updateOrder: (orderData) => api.put('/api/orders', orderData),
  deleteOrder: (orderId) => api.delete(`/api/orders/${orderId}`),
};
