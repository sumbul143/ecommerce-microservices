import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { Spinner, Alert } from '../components/UI';
import { Grid3x3, Package, ChevronRight } from 'lucide-react';

export function AllCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await productService.getCategories();
      setCategories(response.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
      setError('Failed to load categories. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryClick = (categoryTitle) => {
    navigate(`/categories/${encodeURIComponent(categoryTitle)}`);
  };

  // Category icons/emojis for visual appeal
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center gap-3 mb-3">
            <Grid3x3 className="w-8 h-8 text-primary-600" />
            <h1 className="text-4xl font-display font-bold text-slate-900">
              Shop by Category
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl">
            Explore our wide range of products organized by category. Find exactly what you're looking for.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Spinner size="lg" />
            <p className="text-slate-600 mt-4">Loading categories...</p>
          </div>
        ) : error ? (
          <Alert type="error" title="Loading Error" message={error} />
        ) : categories.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-lg text-slate-500">No categories available</p>
            <button
              onClick={loadCategories}
              className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Category Count */}
            <div className="mb-8">
              <p className="text-sm text-slate-600 font-medium">
                {categories.length} Categories Available
              </p>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categories.map(category => (
                <button
                  key={category.categoryId}
                  onClick={() => handleCategoryClick(category.categoryTitle)}
                  className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Background gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-primary-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* Content */}
                  <div className="relative p-8 h-full flex flex-col justify-between">
                    {/* Icon */}
                    <div className="mb-6">
                      <div className="text-5xl mb-4">
                        {getCategoryIcon(category.categoryTitle)}
                      </div>
                    </div>

                    {/* Category Info */}
                    <div className="text-left">
                      <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-primary-600 transition-colors">
                        {category.categoryTitle}
                      </h3>

                      {category.categoryDescription && (
                        <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                          {category.categoryDescription}
                        </p>
                      )}

                      {/* CTA */}
                      <div className="flex items-center gap-2 text-primary-600 font-semibold text-sm group-hover:gap-3 transition-all">
                        <span>Browse</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Hover overlay border */}
                  <div className="absolute inset-0 rounded-2xl border-2 border-primary-600 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </button>
              ))}
            </div>

            {/* Featured Collection Alert */}
            <div className="mt-16 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-white text-center">
              <h2 className="text-2xl font-bold mb-2">New Arrivals</h2>
              <p className="mb-6 text-primary-100 max-w-2xl mx-auto">
                Check out the latest products added to our collection
              </p>
              <button
                onClick={() => navigate('/products?sort=newest')}
                className="px-8 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
              >
                View New Products
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AllCategoriesPage;
