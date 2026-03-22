import api from './api';

export const taxService = {
  getTaxRates: (params) => api.get('/tax-rates/paging', { params }),
  getTaxRateById: (id) => api.get(`/tax-rates/${id}`),
  createTaxRate: (taxData) => api.post('/tax-rates', taxData),
  updateTaxRate: (id, taxData) => api.put(`/tax-rates/${id}`, taxData),
  deleteTaxRate: (id) => api.delete(`/tax-rates/${id}`),
};
