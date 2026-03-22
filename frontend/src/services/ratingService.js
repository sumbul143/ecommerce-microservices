import api from './api';

export const ratingService = {
  getProductRatings: (productId) => 
    api.get(`/storefront/ratings/products/${productId}`),
  getAverageRating: (productId) => 
    api.get(`/storefront/ratings/product/${productId}/average-star`),
  createRating: (ratingData) => api.post('/storefront/ratings', ratingData),
  getAllRatings: (params) => api.get('/backoffice/ratings', { params }),
  deleteRating: (ratingId) => api.delete(`/backoffice/ratings/${ratingId}`),
};
