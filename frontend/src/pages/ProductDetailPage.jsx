import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Truck, Shield, RotateCcw, ChevronLeft, Package, Check, Minus, Plus } from 'lucide-react';
import { productService } from '../services/productService';
import { ratingService } from '../services/ratingService';
import { Spinner, Alert, Button, Badge } from '../components/UI';
import { formatCurrency } from '../utils/helpers';
import { useCartStore } from '../store/cartStore';
import { useFavouritesStore } from '../store/favouritesStore';

export function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [ratings, setRatings] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  const { addItem } = useCartStore();
  const { addToFavourites, removeFromFavourites, isFavourite } = useFavouritesStore();
  const isFav = isFavourite(product?.id);

  useEffect(() => {
    loadProductDetails();
    loadRatings();
  }, [id]);

  async function loadProductDetails() {
    try {
      setIsLoading(true);
      const response = await productService.getProductById(id);
      setProduct(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load product');
    } finally {
      setIsLoading(false);
    }
  }

  async function loadRatings() {
    try {
      const [ratingsRes, avgRes] = await Promise.all([
        ratingService.getProductRatings(id),
        ratingService.getAverageRating(id),
      ]);
      setRatings(ratingsRes.data || []);
      setAverageRating(avgRes.data?.averageRating || 0);
    } catch (err) {
      console.error('Failed to load ratings:', err);
    }
  }

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleToggleFavourite = () => {
    if (product) {
      if (isFav) removeFromFavourites(product.id);
      else addToFavourites(product);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-slate-500 text-sm">Loading product…</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Link to="/products" className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 text-sm font-medium">
            <ChevronLeft className="w-4 h-4" /> Back to Products
          </Link>
          <Alert type="error" title="Error" message={error || 'Product not found'} />
        </div>
      </div>
    );
  }

  const images = [product.imageUrl, ...(product.images || [])].filter(Boolean);
  const discountPct = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : product.discount;

  const guarantees = [
    { icon: Truck,     title: 'Free Shipping',  desc: 'On orders over $50' },
    { icon: RotateCcw, title: '30-Day Returns', desc: 'Hassle-free returns' },
    { icon: Shield,    title: 'Secure Payment', desc: '100% safe & encrypted' },
    { icon: Package,   title: 'Quality Promise', desc: 'Authentic products only' },
  ];

  const tabs = ['description', 'specifications', 'reviews'];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <Link to="/products" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-600 transition-colors font-medium">
            <ChevronLeft className="w-4 h-4" /> Back to Products
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* ── Image Gallery ─────────────────────────────────── */}
          <div className="space-y-3">
            <div className="relative bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-card aspect-square">
              <img
                src={images[selectedImage] || 'https://placehold.co/600x600/e2e8f0/94a3b8?text=No+Image'}
                alt={product.name}
                className="w-full h-full object-contain p-4"
              />
              {discountPct > 0 && (
                <div className="absolute top-4 left-4">
                  <span className="bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow">
                    -{discountPct}% OFF
                  </span>
                </div>
              )}
              {product.stock === 0 && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                  <span className="text-slate-600 font-bold text-lg">Out of Stock</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-18 h-18 flex-shrink-0 rounded-xl border-2 overflow-hidden transition-all duration-200 ${
                      selectedImage === idx
                        ? 'border-primary-500 shadow-glow scale-105'
                        : 'border-slate-200 hover:border-primary-300'
                    }`}
                    style={{ width: 72, height: 72 }}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ───────────────────────────────────── */}
          <div className="space-y-6">
            {/* Category & name */}
            {product.category && (
              <Badge variant="primary">{product.category}</Badge>
            )}
            <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 leading-snug">
              {product.name}
            </h1>

            {/* Rating row */}
            <div className="flex items-center gap-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(averageRating)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-200 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700">{averageRating.toFixed(1)}</span>
              <span className="text-sm text-slate-400">({ratings.length} reviews)</span>
              {product.stock > 0 && (
                <Badge variant="success" className="ml-auto">In Stock</Badge>
              )}
            </div>

            {/* Price */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-display font-bold text-slate-900">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-lg text-slate-400 line-through mb-1">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg mb-1">
                    Save {discountPct}%
                  </span>
                )}
              </div>
              {product.stock > 0 && product.stock <= 10 && (
                <p className="text-sm text-amber-600 font-medium mt-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse" />
                  Only {product.stock} left in stock!
                </p>
              )}
            </div>

            {/* Quantity + Actions */}
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-600">Quantity</span>
                <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-inner-sm">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2.5 text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 py-2.5 font-semibold text-slate-800 border-x border-slate-200 min-w-[48px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock || 99, q + 1))}
                    className="px-3 py-2.5 text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleAddToCart}
                  size="lg"
                  disabled={product.stock === 0}
                  className={`flex-1 transition-all ${addedToCart ? '!bg-emerald-500' : ''}`}
                >
                  {addedToCart ? (
                    <><Check className="w-5 h-5" /> Added!</>
                  ) : (
                    <><ShoppingCart className="w-5 h-5" /> Add to Cart</>
                  )}
                </Button>
                <button
                  onClick={handleToggleFavourite}
                  className={`px-4 py-3 rounded-xl border-2 transition-all duration-200 ${
                    isFav
                      ? 'bg-rose-50 border-rose-300 text-rose-500'
                      : 'bg-white border-slate-200 text-slate-400 hover:border-rose-300 hover:text-rose-400'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            {/* Guarantees grid */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {guarantees.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3 bg-white rounded-xl p-3 border border-slate-100">
                  <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs Section ──────────────────────────────────────── */}
        <div className="mt-12 bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-slate-100 bg-slate-50">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-sm font-semibold capitalize transition-colors relative ${
                  activeTab === tab
                    ? 'text-primary-600 bg-white'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab}
                {tab === 'reviews' && ratings.length > 0 && (
                  <span className="ml-2 text-[10px] bg-primary-100 text-primary-600 font-bold px-1.5 py-0.5 rounded-full">
                    {ratings.length}
                  </span>
                )}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </button>
            ))}
          </div>

          <div className="p-6 md:p-8">
            {/* Description */}
            {activeTab === 'description' && (
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                <p>{product.description || 'No description available.'}</p>
              </div>
            )}

            {/* Specifications */}
            {activeTab === 'specifications' && (
              product.specifications ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-sm font-semibold text-slate-700 min-w-[120px]">{key}</span>
                      <span className="text-sm text-slate-500">{value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-sm">No specifications available.</p>
              )
            )}

            {/* Reviews */}
            {activeTab === 'reviews' && (
              <div>
                {ratings.length > 0 ? (
                  <>
                    {/* Rating summary */}
                    <div className="flex items-center gap-6 mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="text-center">
                        <p className="text-5xl font-display font-bold text-slate-900">{averageRating.toFixed(1)}</p>
                        <div className="flex justify-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < Math.round(averageRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{ratings.length} reviews</p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {ratings.map((rating, idx) => (
                        <div key={idx} className="flex gap-4 pb-5 border-b border-slate-100 last:border-0 last:pb-0">
                          <div className="w-10 h-10 bg-hero-gradient text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {(rating.userName || 'U')[0].toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-semibold text-slate-800 text-sm">{rating.userName || 'Anonymous'}</h4>
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={`w-3.5 h-3.5 ${i < rating.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">{rating.comment}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10">
                    <div className="text-5xl mb-3">⭐</div>
                    <p className="text-slate-500 font-medium">No reviews yet</p>
                    <p className="text-sm text-slate-400 mt-1">Be the first to review this product!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}