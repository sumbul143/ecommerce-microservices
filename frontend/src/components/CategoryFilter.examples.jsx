/**
 * CategoryFilter Component Examples
 * =====================================
 * 
 * This file demonstrates various ways to use the CategoryFilter component
 * in your application. Copy and adapt these examples to your needs.
 */

// ============================================================================
// EXAMPLE 1: Simple Category Filter in Sidebar (Current Usage)
// ============================================================================

import { useState } from 'react';
import { CategoryFilter } from '../components/CategoryFilter';

export function Example1_SidebarFilter() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [products, setProducts] = useState([]);

  const handleCategoryChange = async (category) => {
    setSelectedCategory(category);
    // Fetch products for selected category
    if (category) {
      const response = await fetch(
        `/api/products?category=${encodeURIComponent(category)}`
      );
      const data = await response.json();
      setProducts(data);
    } else {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    }
  };

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-64 bg-white rounded-lg shadow p-5 h-fit sticky top-20">
        <h2 className="text-lg font-bold text-slate-800 mb-6">Filters</h2>

        {/* Category Filter */}
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-slate-600 uppercase mb-3">
            Category
          </h3>
          <CategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
            displayType="buttons"  // vertical list of buttons
          />
        </div>

        {/* Other filters can go here */}
      </aside>

      {/* Products Grid */}
      <main className="flex-1">
        <div className="grid grid-cols-3 gap-4">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-lg shadow p-4">
              <h4 className="font-bold">{product.name}</h4>
              <p className="text-sm text-slate-600">{product.category}</p>
              <p className="text-lg font-bold text-primary-600">${product.price}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// EXAMPLE 2: Dropdown Category Filter in Header/Navigation
// ============================================================================

export function Example2_HeaderDropdown() {
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Store</h1>

        {/* Category Filter Dropdown */}
        <div className="w-64">
          <CategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            displayType="dropdown"  // compact dropdown menu
          />
        </div>

        <div className="flex gap-2">
          <button>Cart</button>
          <button>Account</button>
        </div>
      </div>
    </header>
  );
}

// ============================================================================
// EXAMPLE 3: Grid Layout Category Browser
// ============================================================================

export function Example3_CategoryBrowser() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleCategoryChange = async (category) => {
    setSelectedCategory(category);
    setIsLoading(true);

    try {
      const url = category
        ? `/storefront/catalog-search?category=${encodeURIComponent(category)}`
        : `/storefront/catalog-search`;

      const response = await fetch(url);
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Browse Products</h1>
      <p className="text-slate-600 mb-8">
        Select a category to explore our collection
      </p>

      {/* Grid Display of Categories */}
      <div className="mb-12">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          displayType="grid"  // side-by-side grid layout
        />
      </div>

      {/* Category Description */}
      {selectedCategory && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-blue-900 mb-2">
            {selectedCategory}
          </h2>
          <p className="text-blue-800">
            Browse all products in the {selectedCategory} category
          </p>
        </div>
      )}

      {/* Products Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin">
            <div className="w-6 h-6 border-4 border-primary-200 border-t-primary-600 rounded-full"></div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              <div className="p-4">
                <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-slate-600 mb-3">{product.category}</p>
                <p className="text-xl font-bold text-primary-600">
                  ${product.price?.toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && products.length === 0 && selectedCategory && (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">
            No products found in {selectedCategory}
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// EXAMPLE 4: Advanced Filters with Multiple Categories (Checkbox Style)
// ============================================================================

export function Example4_AdvancedFilters() {
  const [filters, setFilters] = useState({
    categories: [],  // array for multiple selections
    priceRange: [0, 1000],
    inStock: true,
  });

  const handleCategoryChange = (category) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  return (
    <div className="flex gap-6">
      {/* Sidebar Filters */}
      <aside className="w-72 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold mb-6">Advanced Search</h2>

        {/* Brand Filter */}
        <div className="mb-8 pb-8 border-b">
          <h3 className="font-semibold text-slate-800 mb-3">Brands</h3>
          {['Apple', 'Samsung', 'Sony'].map(brand => (
            <label key={brand} className="block mb-2">
              <input type="checkbox" className="mr-2" />
              <span className="text-sm">{brand}</span>
            </label>
          ))}
        </div>

        {/* Price Range Filter */}
        <div className="mb-8 pb-8 border-b">
          <h3 className="font-semibold text-slate-800 mb-3">Price Range</h3>
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.priceRange[0]}
              placeholder="Min"
              className="w-1/2 px-2 py-1 border rounded"
            />
            <input
              type="number"
              value={filters.priceRange[1]}
              placeholder="Max"
              className="w-1/2 px-2 py-1 border rounded"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <h3 className="font-semibold text-slate-800 mb-3">Category</h3>
          <CategoryFilter
            selectedCategory={filters.categories[0] || ''}
            onCategoryChange={handleCategoryChange}
            displayType="buttons"
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <p className="text-slate-600">
          Selected filters: {JSON.stringify(filters, null, 2)}
        </p>
      </main>
    </div>
  );
}

// ============================================================================
// EXAMPLE 5: Mobile-Friendly Category Filter (Modal/Drawer)
// ============================================================================

import { useState } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';

export function Example5_MobileFilters() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-white border-b p-4">
        <h1 className="text-xl font-bold">Products</h1>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Mobile Filter Modal/Drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black/50 md:static md:bg-transparent">
          <div className="fixed right-0 top-0 h-full w-72 bg-white md:static md:w-64 md:h-auto overflow-y-auto">
            <div className="flex justify-between items-center p-4 md:hidden border-b">
              <h2 className="font-bold">Filters</h2>
              <button
                onClick={() => setShowFilters(false)}
                className="text-slate-500 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filters Content */}
            <div className="p-4 space-y-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-3">Category</h3>
                <CategoryFilter
                  selectedCategory={selectedCategory}
                  onCategoryChange={(cat) => {
                    setSelectedCategory(cat);
                    setShowFilters(false); // Close on mobile after selection
                  }}
                  displayType="buttons"
                />
              </div>

              {/* Apply Filters Button (Mobile) */}
              <button className="md:hidden w-full bg-primary-600 text-white py-3 rounded-lg font-semibold">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <main className="p-4 md:p-8">
        <p className="text-slate-600">
          Selected Category:{' '}
          <span className="font-bold">{selectedCategory || 'All'}</span>
        </p>
      </main>
    </div>
  );
}

// ============================================================================
// EXAMPLE 6: Category Filter with Search Integration
// ============================================================================

export function Example6_WithSearch() {
  const [filters, setFilters] = useState({
    keyword: '',
    category: '',
  });
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = async () => {
    const params = new URLSearchParams();
    if (filters.keyword) params.set('keyword', filters.keyword);
    if (filters.category) params.set('category', filters.category);

    const response = await fetch(
      `/storefront/catalog-search?${params.toString()}`
    );
    const data = await response.json();
    setSearchResults(data.products || []);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Search Bar */}
      <div className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) =>
              setFilters(prev => ({ ...prev, keyword: e.target.value }))
            }
            placeholder="Search products..."
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold"
          >
            Search
          </button>
        </div>
      </div>

      {/* Category Filter + Results */}
      <div className="flex gap-6">
        {/* Filters Sidebar */}
        <aside className="w-48 flex-shrink-0">
          <CategoryFilter
            selectedCategory={filters.category}
            onCategoryChange={(cat) => {
              setFilters(prev => ({ ...prev, category: cat }));
              handleSearch();
            }}
            displayType="buttons"
          />
        </aside>

        {/* Results */}
        <main className="flex-1">
          <div className="mb-4">
            <p className="text-slate-600">
              {searchResults.length} results found
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {searchResults.map(product => (
              <div key={product.id} className="bg-white rounded-lg shadow p-4">
                <h4 className="font-bold mb-2">{product.name}</h4>
                <p className="text-sm text-slate-600 mb-2">
                  {product.category}
                </p>
                <p className="text-lg font-bold text-primary-600">
                  ${product.price?.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// Export all examples for demo
// ============================================================================

export const allExamples = [
  {
    name: 'Sidebar Filter',
    component: Example1_SidebarFilter,
    description: 'Traditional sidebar filter with button list'
  },
  {
    name: 'Header Dropdown',
    component: Example2_HeaderDropdown,
    description: 'Compact dropdown in header navigation'
  },
  {
    name: 'Category Browser',
    component: Example3_CategoryBrowser,
    description: 'Full-page category browsing with grid layout'
  },
  {
    name: 'Advanced Filters',
    component: Example4_AdvancedFilters,
    description: 'Multiple filter types combined'
  },
  {
    name: 'Mobile Filters',
    component: Example5_MobileFilters,
    description: 'Mobile-friendly filter drawer'
  },
  {
    name: 'With Search',
    component: Example6_WithSearch,
    description: 'Category filter + keyword search'
  },
];
