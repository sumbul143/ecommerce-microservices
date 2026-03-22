import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, User, LogOut, Menu, X, Search, Sparkles, Package, Grid3x3 } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { user, isAuthenticated, logout, isSupplier } = useAuthStore();
  const { getItemCount } = useCartStore();
  const cartItemCount = getItemCount();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchValue.trim())}`);
    }
  };

  const navLinkClass = 'relative text-slate-600 hover:text-primary-600 font-medium transition-colors duration-200 after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-0.5 after:bg-primary-500 after:transition-all after:duration-300 hover:after:w-full';

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 bg-hero-gradient rounded-xl flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="hidden sm:block text-xl font-display font-bold bg-clip-text text-transparent bg-hero-gradient">
              ShopLux
            </span>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder="Search products, brands..."
                className="w-full pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all duration-200"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-500 transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-5">
            <Link to="/categories" className={`${navLinkClass} flex items-center gap-1.5`}>
              <Grid3x3 className="w-4 h-4" />
              <span className="text-sm">Categories</span>
            </Link>

            {isAuthenticated ? (
              <>
                {isSupplier() && (
                  <Link to="/supplier" className={`${navLinkClass} flex items-center gap-1.5`}>
                    <Package className="w-4 h-4" />
                    <span className="text-sm">Dashboard</span>
                  </Link>
                )}

                <Link to="/favourites" className={`${navLinkClass} flex items-center gap-1.5`}>
                  <Heart className="w-4 h-4" />
                  <span className="text-sm">Wishlist</span>
                </Link>

                <Link to="/cart" className="relative text-slate-600 hover:text-primary-600 transition-colors">
                  <ShoppingCart className="w-5 h-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-gradient-to-br from-accent-500 to-accent-600 text-white text-[10px] font-bold rounded-full w-4.5 h-4.5 min-w-[18px] min-h-[18px] flex items-center justify-center shadow-sm">
                      {cartItemCount}
                    </span>
                  )}
                </Link>

                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                  <Link to="/profile" className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center hover:bg-primary-200 transition-colors">
                    <User className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-red-100 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={navLinkClass}>
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-hero-gradient text-white px-5 py-2 rounded-xl text-sm font-semibold hover:opacity-90 hover:shadow-glow transition-all duration-200"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-slate-100 flex flex-col gap-1 animate-fade-in">
            <form onSubmit={handleSearch} className="relative mb-3">
              <input
                type="text"
                value={searchValue}
                onChange={e => setSearchValue(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="w-4 h-4" />
              </button>
            </form>
            <Link to="/categories" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
              <Grid3x3 className="w-4 h-4" /> Categories
            </Link>
            {isAuthenticated ? (
              <>
                {isSupplier() && (
                  <Link to="/supplier" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                    <Package className="w-4 h-4" /> Dashboard
                  </Link>
                )}
                <Link to="/favourites" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  <Heart className="w-4 h-4" /> Wishlist
                </Link>
                <Link to="/cart" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  <ShoppingCart className="w-4 h-4" /> Cart {cartItemCount > 0 && `(${cartItemCount})`}
                </Link>
                <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  <User className="w-4 h-4" /> Profile
                </Link>
                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors w-full text-left">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/signup" className="bg-hero-gradient text-white px-4 py-2.5 rounded-xl font-semibold text-center text-sm hover:opacity-90 transition" onClick={() => setMobileMenuOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
