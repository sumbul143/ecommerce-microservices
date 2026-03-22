import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Spinner, Alert } from '../components/UI';
import { CategoryFilter } from '../components/CategoryFilter';
import { productService } from '../services/productService';
import { searchService } from '../services/searchService';
import { X, SlidersHorizontal, Search, LayoutGrid, List } from 'lucide-react';

const inputCls = 'w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all duration-200';

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [gridCols, setGridCols] = useState(3);
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    keyword:  searchParams.get('keyword')  || '',
    category: searchParams.get('category') || '',
    minPrice: parseInt(searchParams.get('minPrice')) || 0,
    maxPrice: parseInt(searchParams.get('maxPrice')) || 10000,
    sort:     searchParams.get('sort')     || 'relevance',
  });

  const [error, setError] = useState(null);

  // Sync URL params → filters when navigating here from the header search bar
  // (component may already be mounted, so useState initial value won't re-run)
  useEffect(() => {
    setFilters({
      keyword:  searchParams.get('keyword')  || '',
      category: searchParams.get('category') || '',
      minPrice: parseInt(searchParams.get('minPrice')) || 0,
      maxPrice: parseInt(searchParams.get('maxPrice')) || 10000,
      sort:     searchParams.get('sort')     || 'relevance',
    });
  }, [searchParams]);

  useEffect(() => { loadProducts(); }, [filters]);

  async function loadProducts() {
    try {
      setIsLoading(true);
      setError(null);
      const hasSearchFilter = filters.keyword || filters.category || filters.minPrice > 0 || filters.maxPrice < 10000;
      let data;
      if (hasSearchFilter) {
        try {
          // Try search-service first (server-side filtering)
          const response = await searchService.searchProducts(filters);
          data = response.data;
        } catch {
          // Fallback: product-service with client-side filtering
          const response = await productService.getAllProducts({});
          data = response.data || [];
          if (filters.category) {
            data = data.filter(p => (p.category || '').toLowerCase() === filters.category.toLowerCase());
          }
          if (filters.keyword) {
            const kw = filters.keyword.toLowerCase();
            data = data.filter(p => (p.name || '').toLowerCase().includes(kw));
          }
          data = data.filter(p => {
            const price = p.price ?? 0;
            return price >= filters.minPrice && (filters.maxPrice >= 10000 || price <= filters.maxPrice);
          });
          if (filters.sort === 'price-low') data = [...data].sort((a, b) => a.price - b.price);
          if (filters.sort === 'price-high') data = [...data].sort((a, b) => b.price - a.price);
        }
      } else {
        const response = await productService.getAllProducts({});
        data = response.data;
      }
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    const newParams = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => { if (v) newParams.set(k, v); });
    setSearchParams(newParams);
  };

  const handleResetFilters = () => {
    setFilters({ keyword: '', category: '', minPrice: 0, maxPrice: 10000, sort: 'relevance' });
    setSearchParams({});
  };

  const activeFilterCount = [
    filters.keyword, filters.category,
    filters.minPrice > 0, filters.maxPrice < 10000,
    filters.sort !== 'relevance',
  ].filter(Boolean).length;

  const sortOptions = [
    { value: 'relevance',   label: 'Relevance' },
    { value: 'price-low',   label: 'Price: Low → High' },
    { value: 'price-high',  label: 'Price: High → Low' },
    { value: 'newest',      label: 'Newest First' },
    { value: 'rating',      label: 'Top Rated' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <h1 className="text-2xl font-display font-bold text-slate-800">
            {filters.keyword ? `Results for "${filters.keyword}"` : 'All Products'}
          </h1>
          {!isLoading && (
            <p className="text-sm text-slate-500 mt-1">
              {products.length} product{products.length !== 1 ? 's' : ''} found
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-6">

          {/* ── Sidebar Filters ─────────────────────────────── */}
          <aside className={`
            fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:static lg:bg-transparent lg:backdrop-blur-none
            ${showFilters ? 'block' : 'hidden lg:block'}
          `} onClick={(e) => e.target === e.currentTarget && setShowFilters(false)}>
            <div className="absolute right-0 top-0 h-full w-72 lg:static lg:w-64 lg:h-auto bg-white lg:bg-transparent flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 sticky top-24 lg:block">
                {/* Mobile header */}
                <div className="flex justify-between items-center mb-5 lg:hidden">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" /> Filters
                  </h2>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Desktop header */}
                <div className="hidden lg:flex justify-between items-center mb-5">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                    <SlidersHorizontal className="w-4 h-4" /> Filters
                    {activeFilterCount > 0 && (
                      <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{activeFilterCount}</span>
                    )}
                  </h2>
                  {activeFilterCount > 0 && (
                    <button onClick={handleResetFilters} className="text-xs text-primary-600 font-semibold hover:text-primary-700">
                      Reset all
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {/* Search */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Keyword</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) => handleFilterChange('keyword', e.target.value)}
                        placeholder="Search products…"
                        className={`${inputCls} pl-9`}
                      />
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Category</label>
                    <CategoryFilter 
                      selectedCategory={filters.category}
                      onCategoryChange={(category) => handleFilterChange('category', category)}
                      displayType="buttons"
                    />
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Price Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] text-slate-400 mb-1">Min ($)</p>
                        <input
                          type="number"
                          value={filters.minPrice}
                          onChange={(e) => handleFilterChange('minPrice', parseInt(e.target.value) || 0)}
                          placeholder="0"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 mb-1">Max ($)</p>
                        <input
                          type="number"
                          value={filters.maxPrice}
                          onChange={(e) => handleFilterChange('maxPrice', parseInt(e.target.value) || 10000)}
                          placeholder="10000"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Sort By</label>
                    <select
                      value={filters.sort}
                      onChange={(e) => handleFilterChange('sort', e.target.value)}
                      className={inputCls}
                    >
                      {sortOptions.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Mobile reset */}
                  <button
                    onClick={handleResetFilters}
                    className="lg:hidden w-full py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* ── Products Grid ────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5 gap-3">
              {/* Mobile filter toggle */}
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden flex items-center gap-2 text-sm font-semibold px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{activeFilterCount}</span>
                )}
              </button>

              <div className="hidden lg:block">
                {!isLoading && (
                  <p className="text-sm text-slate-500">
                    <span className="font-semibold text-slate-800">{products.length}</span> products
                  </p>
                )}
              </div>

              {/* Grid toggle */}
              <div className="flex items-center gap-1 ml-auto bg-white border border-slate-200 rounded-xl p-1">
                {[2, 3, 4].map(cols => (
                  <button
                    key={cols}
                    onClick={() => setGridCols(cols)}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                      gridCols === cols ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-slate-600'
                    }`}
                    title={`${cols} columns`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Spinner size="lg" />
                <p className="text-slate-500 text-sm">Finding products…</p>
              </div>
            ) : error ? (
              <Alert type="error" title="Error loading products" message={error} />
            ) : products.length > 0 ? (
              <div className={`grid gap-5 ${
                gridCols === 2 ? 'grid-cols-1 sm:grid-cols-2' :
                gridCols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
                'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              }`}>
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="font-bold text-slate-800 mb-2">No products found</h3>
                <p className="text-slate-500 text-sm mb-6">
                  {filters.keyword
                    ? `No results for "${filters.keyword}". Try different keywords.`
                    : 'Try adjusting your filters to find what you\'re looking for.'
                  }
                </p>
                <button
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <X className="w-4 h-4" /> Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}