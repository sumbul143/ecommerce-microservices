import api from './api';

// Map backend product DTO to frontend-expected shape
function mapProduct(p) {
  return {
    ...p,
    id: p.productId,
    name: p.productTitle,
    price: p.priceUnit,
    imageUrl: p.imageUrl,
    sku: p.sku,
    stock: p.quantity,
    category: p.category?.categoryTitle,
    categoryId: p.category?.categoryId,
  };
}

function mapProductResponse(response) {
  const data = response.data;
  // Handle Flux<List<ProductDto>> which returns [[...products...]]
  const items = Array.isArray(data?.[0]) ? data[0] : Array.isArray(data) ? data : [];
  return { ...response, data: items.map(mapProduct) };
}

function mapCategoryResponse(response) {
  const data = response.data;
  // Handle Flux<List<CategoryDto>> which returns [[...categories...]]
  const items = Array.isArray(data?.[0]) ? data[0] : Array.isArray(data) ? data : [];
  return { ...response, data: items };
}

export const productService = {
  getAllProducts: (params) => api.get('/api/products', { params }).then(mapProductResponse),
  getProductById: (productId) => api.get(`/api/products/${productId}`).then(r => ({ ...r, data: mapProduct(r.data) })),
  createProduct: (productData) => api.post('/api/products', productData),
  updateProduct: (productId, productData) => api.put(`/api/products/${productId}`, productData),
  deleteProduct: (productId) => api.delete(`/api/products/${productId}`),
  getCategories: () => api.get('/api/categories').then(mapCategoryResponse),
  getProductsByCategory: (categoryName) =>
    api.get('/api/products').then(r => {
      const mapped = mapProductResponse(r);
      if (!categoryName) return mapped;
      const filtered = mapped.data.filter(
        p => (p.category || '').toLowerCase() === categoryName.toLowerCase()
      );
      return { ...mapped, data: filtered };
    }),
};
