import api from './api';

const SORT_TYPE_MAP = {
  'relevance': 'DEFAULT',
  'price-low': 'PRICE_ASC',
  'price-high': 'PRICE_DESC',
  'newest': 'DEFAULT',
};

function mapSearchProducts(data) {
  return (data.products || []).map(p => ({
    ...p,
    id: p.id,
    name: p.name,
    price: p.price,
    imageUrl: p.imageUrl,
    sku: p.sku,
    stock: p.stock,
    category: p.category,
    categoryId: p.categoryId,
  }));
}

export const searchService = {
  searchProducts: ({ keyword = '', category, minPrice, maxPrice, sort, page = 0, size = 12 } = {}) =>
    api.get('/storefront/catalog-search', {
      params: {
        keyword,
        category: category || undefined,
        minPrice: minPrice > 0 ? minPrice : undefined,
        maxPrice: maxPrice < 10000 ? maxPrice : undefined,
        sortType: SORT_TYPE_MAP[sort] || 'DEFAULT',
        page,
        size,
      },
    }).then(r => ({ ...r, data: mapSearchProducts(r.data) })),

  getSearchSuggestions: (keyword) =>
    api.get('/storefront/search_suggest', { params: { keyword } }),
};

