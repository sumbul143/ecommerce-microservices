import api from './api';

export const promotionService = {
  getAllPromotions: (params) => 
    api.get('/backoffice/promotions', { params }),
  createPromotion: (promotionData) => 
    api.post('/backoffice/promotions', promotionData),
  updatePromotion: (promotionData) => 
    api.put('/backoffice/promotions', promotionData),
  deletePromotion: (promotionId) => 
    api.delete(`/backoffice/promotions/${promotionId}`),
};
