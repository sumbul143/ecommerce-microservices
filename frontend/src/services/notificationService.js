import api from './api';

export const notificationService = {
  sendSimpleMail: (mailData) => api.post('/api/email/sendSimpleMail', mailData),
  sendMailWithAttachment: (formData) => 
    api.post('/api/email/sendMailWithAttachment', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getAllNotifications: () => api.get('/api/notifications'),
  getNotificationById: (id) => api.get(`/api/notifications/${id}`),
  createNotification: (notificationData) => 
    api.post('/api/notifications', notificationData),
};
