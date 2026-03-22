import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { cartService } from '../services/cartService';
import { Button, Alert, Spinner } from '../components/UI';
import { formatCurrency } from '../utils/helpers';
import { CreditCard, Truck, Shield, ShieldCheck, Lock, ChevronLeft, Check } from 'lucide-react';

const inputCls = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState('shipping');

  const [shippingData, setShippingData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });

  const [paymentData, setPaymentData] = useState({
    cardName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });

  const shippingCost = total > 50 ? 0 : 10;
  const tax = total * 0.1;
  const finalTotal = total + shippingCost + tax;

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShippingData(prev => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async () => {
    if (!shippingData.fullName || !shippingData.address) {
      setError('Please fill in all shipping details');
      return;
    }

    if (!paymentData.cardNumber || !paymentData.cvv) {
      setError('Please fill in all payment details');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create a cart for this checkout
      const cartResponse = await cartService.createCart({
        userId: user?.id || null,
      });
      const cartId = cartResponse.data?.cartId || 1;

      // Create orders for each cart item - Saga handles payment asynchronously via Kafka
      for (const item of items) {
        const now = new Date();
        const pad = (n, w = 2) => String(n).padStart(w, '0');
        const orderDate = `${pad(now.getDate())}-${pad(now.getMonth()+1)}-${now.getFullYear()}__${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}:${pad(now.getMilliseconds() * 1000, 6)}`;
        await cartService.createOrder({
          orderDate,
          orderDesc: item.name || item.productTitle || 'Order item',
          orderFee: item.price * item.quantity,
          productId: item.id || item.productId,
          cart: { cartId, userId: user?.id || null },
        });
      }

      // Orders created with PENDING status — payment processed asynchronously via Kafka Saga
      clearCart();
      alert('Order placed! Payment is being processed. Check your orders for status updates.');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 mb-4 text-sm">Your cart is empty</p>
          <Button onClick={() => navigate('/cart')}>Back to Cart</Button>
        </div>
      </div>
    );
  }

  const steps = [
    { key: 'shipping', label: 'Shipping', icon: Truck },
    { key: 'payment', label: 'Payment', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Back link */}
        <button onClick={() => navigate('/cart')} className="flex items-center gap-1 text-sm text-slate-500 hover:text-primary-600 transition-colors mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to Cart
        </button>

        <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800 mb-6">Checkout</h1>

        {error && (
          <div className="mb-6">
            <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Steps */}
            <div className="flex gap-3 mb-2">
              {steps.map((step, i) => {
                const Icon = step.icon;
                const isActive = activeStep === step.key;
                const isDone = (step.key === 'shipping' && activeStep === 'payment');
                return (
                  <button
                    key={step.key}
                    onClick={() => setActiveStep(step.key)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-hero-gradient text-white shadow-glow'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-white text-slate-500 border border-slate-200 hover:border-primary-300'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    {step.label}
                  </button>
                );
              })}
            </div>

            {/* Shipping Form */}
            {activeStep === 'shipping' && (
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 animate-fade-in">
                <h2 className="text-lg font-display font-bold text-slate-800 mb-5">Shipping Address</h2>

                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name *</label>
                    <input type="text" name="fullName" value={shippingData.fullName} onChange={handleShippingChange} className={inputCls} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email *</label>
                      <input type="email" name="email" value={shippingData.email} onChange={handleShippingChange} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone *</label>
                      <input type="tel" name="phone" value={shippingData.phone} onChange={handleShippingChange} className={inputCls} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address *</label>
                    <input type="text" name="address" value={shippingData.address} onChange={handleShippingChange} className={inputCls} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">City</label>
                      <input type="text" name="city" value={shippingData.city} onChange={handleShippingChange} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">State</label>
                      <input type="text" name="state" value={shippingData.state} onChange={handleShippingChange} className={inputCls} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Zip Code</label>
                      <input type="text" name="zipCode" value={shippingData.zipCode} onChange={handleShippingChange} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Country</label>
                      <input type="text" name="country" value={shippingData.country} onChange={handleShippingChange} className={inputCls} />
                    </div>
                  </div>

                  <Button onClick={() => setActiveStep('payment')} size="lg" className="w-full mt-2">
                    Continue to Payment
                  </Button>
                </form>
              </div>
            )}

            {/* Payment Form */}
            {activeStep === 'payment' && (
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 animate-fade-in">
                <h2 className="text-lg font-display font-bold text-slate-800 mb-5 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary-500" />
                  Payment Information
                </h2>

                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cardholder Name</label>
                    <input type="text" name="cardName" value={paymentData.cardName} onChange={handlePaymentChange} className={inputCls} />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Card Number</label>
                    <input type="text" name="cardNumber" value={paymentData.cardNumber} onChange={handlePaymentChange} placeholder="1234 5678 9012 3456" className={inputCls} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Expiry Date</label>
                      <input type="text" name="expiryDate" value={paymentData.expiryDate} onChange={handlePaymentChange} placeholder="MM/YY" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">CVV</label>
                      <input type="text" name="cvv" value={paymentData.cvv} onChange={handlePaymentChange} placeholder="123" className={inputCls} />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="w-4 h-4" />
                    Your payment info is encrypted and secure
                  </div>

                  <Button onClick={handleSubmitOrder} size="lg" className="w-full" loading={isLoading} disabled={isLoading}>
                    {isLoading ? 'Processing Payment...' : 'Place Order'}
                  </Button>
                </form>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 sticky top-24">
              <h2 className="text-lg font-display font-bold text-slate-800 mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5 pb-5 border-b border-dashed border-slate-200 max-h-80 overflow-y-auto">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between items-start text-sm">
                    <div>
                      <p className="font-medium text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-slate-700">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 mb-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-slate-700">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping</span>
                  <span className={`font-medium ${shippingCost > 0 ? 'text-slate-700' : 'text-emerald-600'}`}>
                    {shippingCost > 0 ? formatCurrency(shippingCost) : 'Free'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tax (10%)</span>
                  <span className="font-medium text-slate-700">{formatCurrency(tax)}</span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-slate-800">Total</span>
                  <span className="text-xl font-display font-bold gradient-text">{formatCurrency(finalTotal)}</span>
                </div>
              </div>

              {/* Trust badges */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Secure</span>
                <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Fast Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
