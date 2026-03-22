import api from './api';

export const favouriteService = {
  getAllFavourites: () => api.get('/api/favourites'),
  getFavourite: (userId, productId, likeDate) => 
    api.get(`/api/favourites/${userId}/${productId}/${likeDate}`),
  addToFavourites: (favouriteData) => api.post('/api/favourites', favouriteData),
  updateFavourite: (favouriteData) => api.put('/api/favourites', favouriteData),
  removeFromFavourites: (userId, productId, likeDate) => 
    api.delete(`/api/favourites/${userId}/${productId}/${likeDate}`),
};
