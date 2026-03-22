import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { Spinner, Button } from '../components/UI';
import { productService } from '../services/productService';
import { Link } from 'react-router-dom';
import { ChevronRight, Zap, Truck, Shield, Clock, ArrowRight, Sparkles, Tag, Star } from 'lucide-react';

export function HomePage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  async function loadFeaturedProducts() {
    try {
      setIsLoading(true);
      const response = await productService.getAllProducts({ limit: 8 });
      setProducts(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setIsLoading(false);
    }
  }

  const categories = [
    { name: 'Electronics', icon: '💻', color: 'from-blue-500 to-indigo-600', count: '2k+ products' },
    { name: 'Clothing', icon: '👕', color: 'from-rose-400 to-pink-600', count: '5k+ products' },
    { name: 'Home', icon: '🏠', color: 'from-amber-400 to-orange-500', count: '3k+ products' },
    { name: 'Books', icon: '📚', color: 'from-emerald-400 to-teal-600', count: '1k+ products' },
  ];

  const features = [
    { icon: Zap,    title: 'Fast Delivery',    desc: 'Express shipping worldwide',    bg: 'bg-amber-50',   iconColor: 'text-amber-500' },
    { icon: Shield, title: 'Secure Payment',   desc: 'SSL encrypted transactions',    bg: 'bg-emerald-50', iconColor: 'text-emerald-500' },
    { icon: Truck,  title: 'Free Shipping',    desc: 'On all orders over $50',        bg: 'bg-blue-50',    iconColor: 'text-blue-500' },
    { icon: Clock,  title: '24/7 Support',     desc: 'We\'re always here to help',   bg: 'bg-purple-50',  iconColor: 'text-purple-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ─── Hero Section ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-hero-gradient text-white">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-16 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white/90 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 border border-white/30">
              <Sparkles className="w-3.5 h-3.5" />
              New arrivals every week
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-5 drop-shadow-sm">
              Shop the Latest
              <br />
              <span className="text-yellow-300">Trends &amp; Deals</span>
            </h1>
            <p className="text-lg md:text-xl opacity-90 mb-8 leading-relaxed max-w-lg">
              Discover thousands of curated products at amazing prices. Premium quality, fast delivery, and unbeatable value.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-7 py-3 rounded-xl hover:bg-white/90 hover:shadow-lg transition-all duration-200"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products?category=electronics"
                className="inline-flex items-center gap-2 bg-white/20 border border-white/40 text-white font-semibold px-7 py-3 rounded-xl hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
              >
                Explore Categories
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-10">
              {[['50k+', 'Products'], ['200k+', 'Customers'], ['4.9', 'Star Rating']].map(([val, lbl]) => (
                <div key={lbl}>
                  <p className="text-2xl font-display font-bold">{val}</p>
                  <p className="text-xs text-white/70 font-medium mt-0.5">{lbl}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero illustration placeholder */}
          <div className="hidden md:flex justify-center items-center animate-float">
            <div className="relative w-72 h-72">
              <div className="absolute inset-0 bg-white/15 rounded-3xl backdrop-blur-sm border border-white/30 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-8xl mb-4">🛍️</div>
                  <p className="text-white/80 font-medium">Premium Shopping</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Bar ─────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc, bg, iconColor }) => (
              <div key={title} className={`flex items-center gap-4 p-4 rounded-xl ${bg} transition-transform hover:-translate-y-0.5 duration-200`}>
                <div className={`w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 ${iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Category Grid ────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-xs font-semibold text-primary-500 uppercase tracking-wider mb-1">Browse by</p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-800">Popular Categories</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(({ name, icon, color, count }) => (
            <Link
              key={name}
              to={`/products?category=${name.toLowerCase()}`}
              className="group relative overflow-hidden rounded-2xl h-36 cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-90 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4">
                <span className="text-4xl mb-2 group-hover:scale-110 transition-transform duration-300">{icon}</span>
                <h3 className="font-bold text-base">{name}</h3>
                <p className="text-xs opacity-75 mt-0.5">{count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── Featured Products ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-xs font-semibold text-primary-500 uppercase tracking-wider mb-1">Hand-picked for you</p>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-800">Featured Products</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Spinner size="lg" />
            <p className="text-slate-500 text-sm">Loading amazing products…</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <p className="text-red-600 font-semibold mb-1">Oops! Something went wrong</p>
            <p className="text-red-500 text-sm mb-4">{error}</p>
            <Button onClick={loadFeaturedProducts} variant="danger" size="sm">Try Again</Button>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🛒</div>
            <p className="text-slate-500 mb-4">No products available right now</p>
            <Link to="/products">
              <Button>Browse All Products</Button>
            </Link>
          </div>
        )}
      </section>

      {/* ─── Promo Banner ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-10 md:p-14 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-500/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl pointer-events-none" />

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-yellow-400/20 text-yellow-300 text-xs font-bold px-3 py-1.5 rounded-full mb-5 border border-yellow-400/30">
                <Tag className="w-3.5 h-3.5" /> Limited Time Offer
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3 leading-tight">
                Get Up to <span className="text-yellow-300">40% Off</span><br />on Top Products
              </h2>
              <p className="text-slate-300 mb-6">Don't miss out on our biggest sale of the season. Shop now before it's gone!</p>
              <Link to="/products">
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-xl">
                  Shop the Sale <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <div className="hidden md:flex justify-center">
              <div className="text-center">
                <div className="text-8xl mb-3 animate-float">🎁</div>
                <div className="flex justify-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-400">Rated 4.9/5 by our customers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Newsletter ───────────────────────────────────────── */}
      <section className="bg-white border-t border-slate-100 py-14">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Sparkles className="w-7 h-7 text-primary-600" />
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-800 mb-2">Stay in the Loop</h2>
          <p className="text-slate-500 mb-7">Get exclusive deals, new arrivals and insider-only discounts delivered straight to your inbox.</p>
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all"
              required
            />
            <Button type="submit" size="lg">
              Subscribe
            </Button>
          </form>
          <p className="text-xs text-slate-400 mt-4">No spam, ever. Unsubscribe at any time.</p>
        </div>
      </section>
    </div>
  );
}