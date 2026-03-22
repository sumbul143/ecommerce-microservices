import api from './api';

export const mediaService = {
  uploadMedia: (formData) => 
    api.post('/medias', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getAllMedia: () => api.get('/medias'),
  getMediaById: (id) => api.get(`/medias/${id}`),
  deleteMedia: (id) => api.delete(`/medias/${id}`),
};
