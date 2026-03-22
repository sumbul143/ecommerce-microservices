import api from './api';

export const paymentService = {
  getAllPayments: (params) => api.get('/api/payments', { params }),
  getPaymentById: (paymentId) => api.get(`/api/payments/${paymentId}`),
  createPayment: (paymentData) => api.post('/api/payments', paymentData),
  updatePayment: (paymentData) => api.put('/api/payments', paymentData),
  deletePayment: (paymentId) => api.delete(`/api/payments/${paymentId}`),
  processPayment: (paymentId) => api.post(`/api/payments/${paymentId}/process`),
};
