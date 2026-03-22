import { useState, useEffect } from 'react';
import { productService } from '../services/productService';
import { ChevronDown, Grid3x3 } from 'lucide-react';

export function CategoryFilter({ 
  selectedCategory, 
  onCategoryChange,
  displayType = 'buttons' // 'buttons', 'dropdown', 'grid'
}) {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await productService.getCategories();
      const cats = response.data || [];
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load categories:', err);
      setError('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategorySelect = (categoryTitle) => {
    onCategoryChange(categoryTitle === selectedCategory ? '' : categoryTitle);
    setIsDropdownOpen(false);
  };

  const selectedCategoryLabel = categories.find(
    cat => cat.categoryTitle === selectedCategory
  )?.categoryTitle || 'All Categories';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-red-600 p-4 bg-red-50 rounded-lg">
        {error}
      </div>
    );
  }

  // Dropdown display type
  if (displayType === 'dropdown') {
    return (
      <div className="relative w-full">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full flex items-center justify-between px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Grid3x3 className="w-4 h-4" />
            {selectedCategoryLabel}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {isDropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-50">
            <button
              onClick={() => handleCategorySelect('')}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                !selectedCategory
                  ? 'bg-primary-50 text-primary-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>

            {categories.map(cat => (
              <button
                key={cat.categoryId}
                onClick={() => handleCategorySelect(cat.categoryTitle)}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors border-t border-slate-100 ${
                  selectedCategory === cat.categoryTitle
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat.categoryTitle}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Grid display type
  if (displayType === 'grid') {
    return (
      <div className="space-y-3">
        <button
          onClick={() => handleCategorySelect('')}
          className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
            !selectedCategory
              ? 'bg-primary-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Categories
        </button>

        <div className="grid grid-cols-2 gap-2">
          {categories.map(cat => (
            <button
              key={cat.categoryId}
              onClick={() => handleCategorySelect(cat.categoryTitle)}
              className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                selectedCategory === cat.categoryTitle
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.categoryTitle}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Default buttons display type
  return (
    <div className="space-y-1.5">
      <button
        onClick={() => handleCategorySelect('')}
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
          !selectedCategory
            ? 'bg-primary-50 text-primary-700 font-semibold'
            : 'text-slate-600 hover:bg-slate-50'
        }`}
      >
        All Categories
      </button>

      {categories.map(cat => (
        <button
          key={cat.categoryId}
          onClick={() => handleCategorySelect(cat.categoryTitle)}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
            selectedCategory === cat.categoryTitle
              ? 'bg-primary-50 text-primary-700 font-semibold'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          {cat.categoryTitle}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
