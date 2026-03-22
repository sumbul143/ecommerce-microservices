import api from './api';

export const inventoryService = {
  checkInventory: (productName) => 
    api.get('/api/inventory', { params: { productName } }),
  validateToken: () => api.get('/api/inventory/validateToken'),
};
