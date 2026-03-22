import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import { Button, Alert } from '../components/UI';
import { validateEmail, validatePassword } from '../utils/helpers';
import { Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowRight, CheckCircle, Phone } from 'lucide-react';

const inputCls = (hasError) =>
  `w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm text-slate-800 placeholder-slate-400
   focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent focus:bg-white transition-all duration-200
   ${hasError ? 'border-red-400 bg-red-50' : 'border-slate-200'}`;

export function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // FIXED: Added all required backend fields
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'M',
    phone: '',
    agreeToTerms: false,
  });

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    
    // Check fullname is at least 6 characters (backend requirement)
    const fullname = `${formData.firstName} ${formData.lastName}`.trim();
    if (fullname.length < 6) newErrors.firstName = 'First and last name together must be 6+ characters';
    
    if (!validateEmail(formData.email)) newErrors.email = 'Please enter a valid email';
    
    // FIXED: Enhanced password validation for backend requirements
    // Password must: 8+ chars, contain uppercase, lowercase, and numbers
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must be 8+ chars with uppercase, lowercase, and numbers';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords must match';
    }
    
    // FIXED: Added phone validation
    // Backend requires: Vietnamese format starting with 0 or international +84
    // Allow spaces, hyphens, and parentheses, then validate
    const cleanedPhone = formData.phone.replace(/[\s\-()]/g, '');
    // Accept: 0XXXXXXXXX (10-11 digits starting with 0) or +84XXXXXXXXX (9-10 digits after +84)
    const phoneRegex = /^(\+84[0-9]{9,10}|0[0-9]{9,10})$/;
    if (!phoneRegex.test(cleanedPhone)) {
      newErrors.phone = 'Phone must start with 0 (like 0912345678) or +84912345678';
    }
    
    if (!formData.gender) newErrors.gender = 'Please select a gender';
    if (!formData.agreeToTerms) newErrors.agreeToTerms = 'You must agree to the terms';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setError(null);
    
    try {
      // FIXED: Updated request payload to include all backend-required fields
      // Clean phone number by removing spaces, hyphens, parentheses
      const cleanedPhone = formData.phone.replace(/[\s\-()]/g, '');
      
      // Generate username: ensure it's at least 6 characters (backend requirement)
      // Use email prefix, but if too short, use full email local part with numbers appended
      const emailLocal = formData.email.split('@')[0];
      let username = emailLocal;
      if (username.length < 6) {
        // Use email + timestamp suffix to ensure 6+ characters
        username = emailLocal + Math.random().toString().substring(2, 8);
      }
      
      const response = await userService.signup({
        fullname: `${formData.firstName} ${formData.lastName}`,  // Combine first+last name
        username: username,  // Ensure 6+ characters
        email: formData.email,
        password: formData.password,
        gender: formData.gender,
        phone: cleanedPhone,  // Send cleaned phone number to backend
        roles: ['USER']  // Default role for new users
        // Note: Don't send avatar as empty string - backend validates format if provided
      });
      
      const data = response.data;
      console.log('Signup response:', data);
      
      // Backend returns ResponseMessage with a "message" field for signup
      // Success: "Create user: <username> successfully."
      // Error:   "Error occurred while creating the account: ..."
      if (data.message && data.message.toLowerCase().includes('error')) {
        setError(data.message);
        return;
      }
      
      const token = data.access_token || data.token;
      const userInfo = data.information || data.user_info || data.user || {};
      const roles = userInfo.roles || [];
      
      if (token) {
        login(userInfo, token, roles);
        navigate('/');
      } else {
        // Signup returns ResponseMessage on success, redirect to login
        navigate('/login', { state: { message: 'Account created successfully! Please login.' } });
      }
    } catch (err) {
      console.error('Signup error response:', err.response);
      console.error('Error details:', err.response?.data);
      
      let errorMsg = 'Signup failed. Please try again.';
      
      // Extract error message from various possible response structures
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.response?.data?.errors) {
        // Handle validation errors as an object
        const errorValues = Object.values(err.response.data.errors);
        errorMsg = errorValues[0] || errorMsg;
      } else if (err.response?.data?.error) {
        errorMsg = err.response.data.error;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = formData.password.length >= 12 ? 3 : formData.password.length >= 8 ? 2 : formData.password.length >= 4 ? 1 : 0;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'][passwordStrength];
  const strengthColor = ['bg-slate-200', 'bg-red-400', 'bg-amber-400', 'bg-emerald-500'][passwordStrength];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden flex-col items-center justify-center p-12 text-white">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="relative text-center max-w-sm">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/30">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-display font-bold mb-4">Join ShopLux</h2>
          <p className="text-white/80 text-lg leading-relaxed mb-8">
            Create an account to unlock exclusive deals, track your orders, and enjoy a personalized shopping experience.
          </p>
          <div className="space-y-4 text-left max-w-xs mx-auto">
            {['Exclusive member discounts', 'Free shipping on first order', 'Priority customer support'].map(text => (
              <div key={text} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
                <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-slide-up">
          {/* Logo (mobile only) */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-10 h-10 bg-hero-gradient rounded-xl flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-display font-bold text-slate-800">ShopLux</span>
          </div>

          <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-8">
            <div className="mb-7">
              <h1 className="text-2xl font-display font-bold text-slate-900">Create Account</h1>
              <p className="text-slate-500 text-sm mt-1">Fill in the details to get started</p>
            </div>

            {error && (
              <div className="mb-5">
                <Alert type="error" title="Signup Error" message={error} onClose={() => setError(null)} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" className={inputCls(errors.firstName)} />
                  </div>
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" className={inputCls(errors.lastName)} />
                  </div>
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className={inputCls(errors.email)} />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className={inputCls(errors.gender)}>
                  <option value="">Select gender</option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
                {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="tel" 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange} 
                    placeholder="+84912345678 or 0912345678" 
                    className={inputCls(errors.phone)} 
                  />
                </div>
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={inputCls(errors.password)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="mt-2 text-xs text-slate-600">
                  <p>Must contain:</p>
                  <p className={formData.password.length >= 8 ? 'text-green-600' : 'text-slate-500'}>✓ 8+ characters</p>
                  <p className={/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-slate-500'}>✓ Uppercase letter</p>
                  <p className={/[a-z]/.test(formData.password) ? 'text-green-600' : 'text-slate-500'}>✓ Lowercase letter</p>
                  <p className={/\d/.test(formData.password) ? 'text-green-600' : 'text-slate-500'}>✓ Number</p>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter password" className={inputCls(errors.confirmPassword)} />
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Terms */}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  className="w-4 h-4 accent-primary-600 rounded"
                />
                <span className="text-sm text-slate-600">
                  I agree to the{' '}
                  <Link to="/terms" className="text-primary-600 font-semibold hover:text-primary-700">Terms & Conditions</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-primary-600 font-semibold hover:text-primary-700">Privacy Policy</Link>
                </span>
              </label>
              {errors.agreeToTerms && <p className="text-red-500 text-xs mt-1">{errors.agreeToTerms}</p>}

              <Button type="submit" size="lg" className="w-full mt-2" loading={isLoading}>
                {!isLoading && <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
              </Button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-xs text-slate-400 font-medium">or continue with</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            {/* Social signup */}
            <button className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign up with Google
            </button>

            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary-600 hover:text-primary-700 transition-colors">
                Sign in here →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
