import api from './api';

export const userService = {
  signup: (userData) => api.post('/api/auth/signup', userData),
  signin: (credentials) => api.post('/api/auth/signin', credentials),
  logout: () => api.post('/api/auth/logout'),
  getCurrentUser: () => api.get('/api/manager/user'),
  getUserById: (id) => api.get(`/api/manager/user/${id}`),
  getAllUsers: () => api.get('/api/manager/all'),
  assignRoles: (userId, roles) => api.post(`/api/role/${userId}/assign-roles`, { roles }),
  revokeRoles: (userId, roles) => api.post(`/api/role/${userId}/revoke-roles`, { roles }),
  getUserRoles: (userId) => api.get(`/api/role/${userId}/user-roles`),
  updateUser: (userData) => api.put('/api/manager/user', userData),
};
