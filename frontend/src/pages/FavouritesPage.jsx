import { useFavouritesStore } from '../store/favouritesStore';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/UI';
import { Link } from 'react-router-dom';
import { Heart, ArrowLeft, Trash2 } from 'lucide-react';

export function FavouritesPage() {
  const { favourites, clearFavourites } = useFavouritesStore();

  if (favourites.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center animate-slide-up">
          <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <Heart className="w-9 h-9 text-pink-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">No favourites yet</h2>
          <p className="text-slate-500 mb-7 max-w-xs mx-auto">Save the products you love and come back to them anytime</p>
          <Link to="/products">
            <Button size="lg">
              <ArrowLeft className="w-4 h-4" />
              Browse Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">My Wishlist</h1>
            <p className="text-sm text-slate-500 mt-1">{favourites.length} item{favourites.length !== 1 ? 's' : ''} saved</p>
          </div>
          <button
            onClick={clearFavourites}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 font-semibold hover:bg-red-50 px-3 py-2 rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {favourites.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
