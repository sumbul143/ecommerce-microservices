import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Spinner, Alert } from '../components/UI';
import { searchService } from '../services/searchService';
import { productService } from '../services/productService';
import { ChevronRight, Grid3x3, SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react';

const inputCls = 'w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all duration-200';

export function CategoryDetailsPage() {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [gridCols, setGridCols] = useState(3);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    minPrice: parseInt(searchParams.get('minPrice')) || 0,
    maxPrice: parseInt(searchParams.get('maxPrice')) || 10000,
    sort: searchParams.get('sort') || 'relevance',
  });

  // Decode category name from URL
  const decodedCategoryName = decodeURIComponent(categoryName || '');

  useEffect(() => {
    loadProducts();
  }, [filters, decodedCategoryName]);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);

      let products = [];
      try {
        // Try search-service first (supports server-side filtering/sorting)
        const response = await searchService.searchProducts({
          ...filters,
          category: decodedCategoryName,
        });
        products = response.data || [];
      } catch {
        // Fallback: use product-service with client-side category filter
        const response = await productService.getProductsByCategory(decodedCategoryName);
        products = response.data || [];
        // Apply price + sort filters client-side
        products = products.filter(p => {
          const price = p.price ?? 0;
          return price >= filters.minPrice && (filters.maxPrice >= 10000 || price <= filters.maxPrice);
        });
        if (filters.sort === 'price-low') products = [...products].sort((a, b) => a.price - b.price);
        if (filters.sort === 'price-high') products = [...products].sort((a, b) => b.price - a.price);
        if (filters.keyword) {
          const kw = filters.keyword.toLowerCase();
          products = products.filter(p => (p.name || '').toLowerCase().includes(kw));
        }
      }

      setProducts(products);
    } catch (err) {
      console.error('Failed to load products:', err);
      setError('Failed to load products. Please try again later.');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setFilters({
      keyword: '',
      minPrice: 0,
      maxPrice: 10000,
      sort: 'relevance',
    });
    setSearchParams({});
  };

  const activeFilterCount = [
    filters.keyword,
    filters.minPrice > 0,
    filters.maxPrice < 10000,
    filters.sort !== 'relevance',
  ].filter(Boolean).length;

  // Category icons/emojis
  const categoryIcons = {
    'Electronics': '💻',
    'Clothing': '👕',
    'Shoes': '👟',
    'Accessories': '👜',
    'Home': '🏠',
    'Sports': '⚽',
    'Books': '📚',
    'Toys': '🎮',
  };

  const getCategoryIcon = (categoryTitle) => {
    return categoryIcons[categoryTitle] || '📦';
  };

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price-low', label: 'Price: Low → High' },
    { value: 'price-high', label: 'Price: High → Low' },
    { value: 'newest', label: 'Newest First' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate('/categories')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Categories
            </button>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-slate-600">{decodedCategoryName}</span>
          </div>
        </div>
      </div>

      {/* Category Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-start gap-6">
            <div className="text-6xl">{getCategoryIcon(decodedCategoryName)}</div>
            <div className="flex-1">
              <h1 className="text-4xl font-display font-bold mb-2">
                {decodedCategoryName}
              </h1>
              <p className="text-primary-100 text-lg">
                Browse our complete collection of {decodedCategoryName.toLowerCase()} products
              </p>
              {!isLoading && (
                <p className="text-primary-100 mt-4">
                  <span className="font-semibold text-xl">{products.length}</span> products available
                </p>
              )}
            </div>
          </div>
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
                      <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {activeFilterCount}
                      </span>
                    )}
                  </h2>
                  {activeFilterCount > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="text-xs text-primary-600 font-semibold hover:text-primary-700"
                    >
                      Reset all
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {/* Search within category */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      Search
                    </label>
                    <input
                      type="text"
                      value={filters.keyword}
                      onChange={(e) => handleFilterChange('keyword', e.target.value)}
                      placeholder={`Search ${decodedCategoryName.toLowerCase()}…`}
                      className={inputCls}
                    />
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      Price Range
                    </label>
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
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      Sort By
                    </label>
                    <select
                      value={filters.sort}
                      onChange={(e) => handleFilterChange('sort', e.target.value)}
                      className={inputCls}
                    >
                      {sortOptions.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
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
            <div className="flex items-center justify-between mb-6 gap-3">
              {/* Mobile filter toggle */}
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden flex items-center gap-2 text-sm font-semibold px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {activeFilterCount}
                  </span>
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

            {/* Products Display */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Spinner size="lg" />
                <p className="text-slate-500 text-sm">Loading {decodedCategoryName} products…</p>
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
              <div className="text-center py-20">
                <Grid3x3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg text-slate-500 mb-4">
                  No products found in {decodedCategoryName} with the current filters
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CategoryDetailsPage;
