import api from './api';

export const shippingService = {
  getAllShippings: () => api.get('/api/shippings'),
  getShipping: (orderId, productId) => 
    api.get(`/api/shippings/${orderId}/${productId}`),
  createShipping: (shippingData) => api.post('/api/shippings', shippingData),
  updateShipping: (shippingData) => api.put('/api/shippings', shippingData),
  deleteShipping: (orderId, productId) => 
    api.delete(`/api/shippings/${orderId}/${productId}`),
};
