import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft, ShieldCheck, Truck, Tag } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { Button } from '../components/UI';
import { formatCurrency } from '../utils/helpers';

export function CartPage() {
  const { items, total, updateQuantity, removeItem, clearCart } = useCartStore();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    window.location.href = '/checkout';
  };

  const shipping = total > 50 ? 0 : 10;
  const tax = total * 0.1;
  const grandTotal = total + tax + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center animate-slide-up">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <ShoppingCart className="w-9 h-9 text-slate-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Your cart is empty</h2>
          <p className="text-slate-500 mb-7 max-w-xs mx-auto">Looks like you haven't added anything yet. Start exploring our products!</p>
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
        {/* Breadcrumb / Title */}
        <div className="mb-8">
          <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">
            Shopping Cart <span className="text-slate-400 text-lg font-normal">({items.length} item{items.length !== 1 ? 's' : ''})</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, idx) => (
              <div key={item.id} className="bg-white rounded-2xl shadow-card border border-slate-100 p-5 flex gap-4 animate-fade-in" style={{ animationDelay: `${idx * 50}ms` }}>
                <div className="w-24 h-24 rounded-xl bg-slate-50 overflow-hidden shrink-0">
                  <img
                    src={item.imageUrl || '/placeholder.png'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 text-sm truncate">{item.name}</h3>
                  <p className="text-primary-600 font-bold mt-1">{formatCurrency(item.price)}</p>

                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-l-xl transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold text-slate-800">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-r-xl transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-auto w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-slate-900">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 sticky top-24">
              <h2 className="text-lg font-display font-bold text-slate-800 mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5 pb-5 border-b border-dashed border-slate-200 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping</span>
                  <span className="font-semibold text-slate-800">
                    {shipping === 0 ? <span className="text-emerald-600">Free</span> : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tax (10%)</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(tax)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-6">
                <span className="font-display font-bold text-slate-800">Total</span>
                <span className="text-2xl font-display font-bold gradient-text">{formatCurrency(grandTotal)}</span>
              </div>

              {total < 50 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mb-4 text-xs text-amber-700 flex items-center gap-2">
                  <Truck className="w-4 h-4 shrink-0" />
                  Add {formatCurrency(50 - total)} more for free shipping!
                </div>
              )}

              <Button
                onClick={handleCheckout}
                size="lg"
                className="w-full mb-3"
                loading={isCheckingOut}
              >
                Proceed to Checkout
              </Button>

              <button
                onClick={clearCart}
                className="w-full px-4 py-2 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm font-semibold"
              >
                Clear Cart
              </button>

              {/* Trust badges */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-4 justify-center text-slate-400 text-xs">
                <div className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Secure</div>
                <div className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Fast Delivery</div>
                <div className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> Best Price</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
