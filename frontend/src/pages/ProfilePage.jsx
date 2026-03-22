import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { userService } from '../services/userService';
import { cartService } from '../services/cartService';
import { Button, Alert, Spinner, Badge } from '../components/UI';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Package, Mail, Phone, MapPin, LogOut, Heart, DownloadCloud, User, Edit3, X } from 'lucide-react';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const { clearCart } = useCartStore();
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [user, navigate]);

  async function loadOrders() {
    try {
      setIsLoading(true);
      const response = await cartService.getAllOrders();
      setOrders(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  }

  const handleLogout = () => {
    logout();
    clearCart();
    navigate('/');
  };

  const handleSaveProfile = async () => {
    try {
      setIsLoading(true);
      await userService.updateUser(formData);
      updateUser(formData);
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">My Account</h1>
            <p className="text-sm text-slate-500 mt-1">Manage your profile and view your orders</p>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="gap-2 text-red-500 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        {error && (
          <div className="mb-6">
            <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="md:col-span-1 space-y-5">
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6 text-center">
              <div className="w-16 h-16 bg-hero-gradient text-white rounded-2xl flex items-center justify-center text-xl font-display font-bold mx-auto mb-4 shadow-glow">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>

              <h2 className="text-lg font-display font-bold text-slate-800">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>

              <div className="mt-5">
                {!editMode ? (
                  <Button onClick={() => setEditMode(true)} variant="outline" className="w-full gap-2">
                    <Edit3 className="w-4 h-4" /> Edit Profile
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Button onClick={handleSaveProfile} className="w-full" loading={isLoading}>Save Changes</Button>
                    <Button onClick={() => setEditMode(false)} variant="ghost" className="w-full gap-2">
                      <X className="w-4 h-4" /> Cancel
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-2">
              <a href="/favourites" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors text-sm font-medium">
                <Heart className="w-4 h-4" /> My Wishlist
              </a>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors text-sm font-medium">
                <DownloadCloud className="w-4 h-4" /> Downloads
              </a>
            </div>
          </div>

          {/* Profile Edit Form */}
          {editMode && (
            <div className="md:col-span-2">
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
                <h3 className="text-lg font-display font-bold text-slate-800 mb-5">Edit Profile</h3>

                <form className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">First Name</label>
                      <input type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name</label>
                      <input type="text" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> Phone
                      </label>
                      <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> Address
                      </label>
                      <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all" />
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Orders Section */}
          {!editMode && (
            <div className="md:col-span-2">
              <div className="bg-white rounded-2xl shadow-card border border-slate-100 p-6">
                <h3 className="text-lg font-display font-bold text-slate-800 mb-5 flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary-500" />
                  My Orders
                </h3>

                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner />
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-3">
                    {orders.map(order => (
                      <div key={order.orderId} className="border border-slate-100 rounded-xl p-4 hover:shadow-card transition-all duration-200">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">Order #{order.orderId}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{formatDate(order.orderDate)}</p>
                          </div>
                          <Badge variant="success">
                            Completed
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{order.orderDesc}</p>
                        {order.product && (
                          <p className="text-xs text-slate-500 mt-1">Product: {order.product.productTitle}</p>
                        )}
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
                          <span className="text-xs text-slate-500">Product #{order.productId}</span>
                          <span className="font-bold text-primary-600">{formatCurrency(order.orderFee)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">No orders yet. Start shopping!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
