import { create } from 'zustand';

export const useFiltersStore = create((set) => ({
  filters: {
    keyword: '',
    category: '',
    brand: '',
    minPrice: 0,
    maxPrice: 10000,
    sort: 'relevance',
  },

  setKeyword: (keyword) => 
    set(state => ({ filters: { ...state.filters, keyword } })),

  setCategory: (category) =>
    set(state => ({ filters: { ...state.filters, category } })),

  setBrand: (brand) =>
    set(state => ({ filters: { ...state.filters, brand } })),

  setPriceRange: (minPrice, maxPrice) =>
    set(state => ({ filters: { ...state.filters, minPrice, maxPrice } })),

  setSort: (sort) =>
    set(state => ({ filters: { ...state.filters, sort } })),

  resetFilters: () =>
    set({
      filters: {
        keyword: '',
        category: '',
        brand: '',
        minPrice: 0,
        maxPrice: 10000,
        sort: 'relevance',
      },
    }),
}));
