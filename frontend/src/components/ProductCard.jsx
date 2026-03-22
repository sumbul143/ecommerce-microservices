import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/helpers';
import { useFavouritesStore } from '../store/favouritesStore';
import { useCartStore } from '../store/cartStore';

export function ProductCard({ product, onAddToCart, isLoading }) {
  const { addToFavourites, removeFromFavourites, isFavourite } = useFavouritesStore();
  const { addItem } = useCartStore();
  const favourite = isFavourite(product.id);

  const handleFavourite = (e) => {
    e.preventDefault();
    if (favourite) {
      removeFromFavourites(product.id);
    } else {
      addToFavourites(product);
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, 1);
  };

  const discountPct = product.originalPrice && product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : product.discount;

  return (
    <Link to={`/products/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 overflow-hidden border border-slate-100">

        {/* Image Container */}
        <div className="relative h-56 bg-slate-50 overflow-hidden">
          <img
            src={product.imageUrl || 'https://placehold.co/400x300/e2e8f0/94a3b8?text=No+Image'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discountPct > 0 && (
              <span className="bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                -{discountPct}%
              </span>
            )}
            {product.badge && (
              <span className="bg-hero-gradient text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                {product.badge}
              </span>
            )}
            {product.stock === 0 && (
              <span className="bg-slate-700 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                Sold Out
              </span>
            )}
          </div>

          {/* Favourite button (always visible) */}
          <button
            onClick={handleFavourite}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
              favourite
                ? 'bg-rose-500 text-white scale-110'
                : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:scale-110'
            }`}
          >
            <Heart className="w-4 h-4" fill={favourite ? 'currentColor' : 'none'} />
          </button>

          {/* Hover overlay actions */}
          <div className="absolute inset-x-0 bottom-0 p-3 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <button
              onClick={handleAddToCart}
              disabled={isLoading || product.stock === 0}
              className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-400 text-white py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <Link
              to={`/products/${product.id}`}
              onClick={e => e.stopPropagation()}
              className="w-9 h-9 bg-white/90 hover:bg-white rounded-xl flex items-center justify-center transition-colors shadow-sm text-slate-600"
            >
              <Eye className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {product.category && (
            <p className="text-[11px] font-semibold text-primary-500 uppercase tracking-wider mb-1">
              {product.category}
            </p>
          )}

          <h3 className="font-semibold text-slate-800 mb-2 line-clamp-2 text-sm leading-snug group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1.5 mb-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.round(product.rating)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-200 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-500">({product.reviews || 0})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-900">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            {product.stock > 0 ? (
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                In Stock
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                Sold Out
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}