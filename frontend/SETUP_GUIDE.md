# Frontend Setup & Getting Started Guide

## 📋 Overview

A complete React ecommerce frontend has been created with:
- ✅ 11 API service integrations
- ✅ 4 Zustand state management stores
- ✅ 9 complete page components
- ✅ Responsive design with Tailwind CSS
- ✅ JWT authentication
- ✅ Shopping cart, checkout, and payment flow
- ✅ Product search, filters, and ratings
- ✅ User profiles and wishlist

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
Update `.env` or `.env.development`:
```
VITE_API_GATEWAY_URL=http://localhost:8888
```

### 3. Start Development Server
```bash
npm run dev
```
Opens at: http://localhost:5173

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # UI components
│   ├── pages/              # Page components
│   ├── services/           # API clients
│   ├── store/              # Zustand stores
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Helper functions
│   ├── App.jsx
│   └── main.jsx
├── .env files              # Environment variables
├── tailwind.config.js      # Tailwind configuration
├── vite.config.js          # Vite configuration
└── package.json
```

## 🔧 Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 📚 Key Features

### 1. Product Browsing
- Browse all products with pagination
- Filter by category, price, brand
- Sort by relevance, price, rating, newest
- Search with autocomplete suggestions
- View product details with ratings

### 2. Authentication
- User registration with validation
- Login with email and password
- Remember me functionality
- JWT token management
- Automatic logout on token expiry

### 3. Shopping Experience
- Add/remove items from cart
- Update product quantities
- Real-time cart total calculation
- Wishlist/favorites management
- Product ratings and reviews

### 4. Checkout Process
**Step 1: Shipping Information**
- Full name, email, phone
- Delivery address
- City, state, zip code, country

**Step 2: Payment Information**
- Card details input
- Security validation
- Order confirmation

### 5. User Account
- View profile information
- Edit personal details
- View order history
- Track order status
- Manage wishlist

## 🌳 Component Hierarchy

```
App
├── Header
│   ├── Navigation
│   ├── Search
│   └── User Menu
├── Main Content
│   └── [Page Components]
│       ├── HomePage
│       ├── ProductsPage
│       ├── ProductDetailPage
│       ├── CartPage
│       ├── CheckoutPage
│       ├── LoginPage
│       ├── SignupPage
│       ├── ProfilePage
│       └── FavouritesPage
└── Footer
    ├── Company Info
    ├── Quick Links
    ├── Support Links
    └── Contact Info
```

## 🔌 API Integration

All endpoints route through API Gateway (http://localhost:8888)

### Microservices Connected:
1. **User Service** - Authentication & profiles
2. **Product Service** - Product data
3. **Search Service** - Advanced search
4. **Order Service** - Cart & orders
5. **Cart Service** - Shopping cart
6. **Payment Service** - Payments
7. **Rating Service** - Reviews & ratings
8. **Favourite Service** - Wishlist
9. **Inventory Service** - Stock levels
10. **Shipping Service** - Delivery info
11. **Notification Service** - Email/notifications

## 💾 State Management

### useAuthStore
```javascript
- user: Current user object
- token: JWT token
- isAuthenticated: Boolean
- login(user, token)
- logout()
- updateUser(data)
```

### useCartStore
```javascript
- items: Cart items array
- total: Total price
- addItem(product, quantity)
- removeItem(productId)
- updateQuantity(productId, quantity)
- clearCart()
- getItemCount()
```

### useFavouritesStore
```javascript
- favourites: Favorite items array
- addToFavourites(product)
- removeFromFavourites(productId)
- isFavourite(productId)
- clearFavourites()
```

### useFiltersStore
```javascript
- filters: Current filter state
- setKeyword(keyword)
- setCategory(category)
- setPriceRange(min, max)
- setSort(sort)
- resetFilters()
```

## 🎨 Styling

Built with Tailwind CSS:
- **Primary Color**: Blue (#2563eb)
- **Secondary Color**: Gray (#64748b)
- **Success**: Green (#10b981)
- **Error**: Red (#ef4444)
- **Warning**: Yellow (#f59e0b)

Responsive breakpoints:
- Mobile: 0px
- Tablet: 768px (md)
- Desktop: 1024px (lg)

## 🔐 Security Features

- JWT token management
- Automatic logout on 401
- Request interceptors for token attachment
- Form validation
- Protected routes (ProtectedRoute component)
- Secure password requirements
- Email validation

## ⚙️ Configuration

### Environment Variables
```
Development:
VITE_API_GATEWAY_URL=http://localhost:8888

Production:
VITE_API_GATEWAY_URL=https://api.yourdomain.com
```

### Tailwind Config
Edit `tailwind.config.js` to customize colors, fonts, and themes.

## 📦 Dependencies

**Production:**
- react@19.2.4
- react-dom@19.2.4
- react-router-dom@6.20.0
- axios@1.6.0
- zustand@4.4.0
- lucide-react@0.292.0
- date-fns@2.30.0
- clsx@2.0.0

**Development:**
- vite@8.0.1
- @vitejs/plugin-react@6.0.1
- tailwindcss@3.3.0
- postcss@8.4.31
- autoprefixer@10.4.16
- eslint@9.39.4

## 🐛 Troubleshooting

### Issue: API Connection Failed
**Solution:**
1. Verify API Gateway is running on port 8888
2. Check VITE_API_GATEWAY_URL in .env
3. Ensure CORS is enabled on backend

### Issue: Login/Authentication Not Working
**Solution:**
1. Verify User Service is running
2. Check network tab for API errors
3. Clear localStorage and try again

### Issue: Styles Not Showing
**Solution:**
1. Ensure Tailwind CSS is installed: `npm install`
2. Rebuild project: `npm run dev`
3. Clear browser cache: Ctrl+Shift+Delete

### Issue: Cart/Favorites Not Persisting
**Solution:**
1. Check localStorage is enabled
2. Clear browser cache
3. Check browser console for errors

## 📱 Mobile Optimization

- Fully responsive design
- Mobile navigation menu
- Touch-friendly buttons
- Optimized images
- Fast load times

## 🚢 Deployment

### Build for Production
```bash
npm run build
```

### Deployment Options
1. **Vercel**: `vercel deploy`
2. **Netlify**: `netlify deploy --prod`
3. **Docker**: Create Dockerfile with nginx
4. **Traditional Server**: Copy dist/ folder to web server

## 📖 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [React Router Documentation](https://reactrouter.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Zustand Documentation](https://github.com/pmndrs/zustand)

## 🤝 Contributing

To add new features:
1. Create components in `src/components/`
2. Create pages in `src/pages/`
3. Add API services in `src/services/`
4. Use stores for state management
5. Add routes in `src/App.jsx`

## 📝 Notes

- All API responses should have data in response.data
- JWT tokens are auto-attached to requests
- localStorage is used for cart, favorites, and auth tokens
- Zustand persists cart and favorites to localStorage by default
- Error handling includes user-friendly messages

## ✨ Future Enhancements

- [ ] Add TypeScript support
- [ ] Add unit tests
- [ ] Add e2e tests
- [ ] Add analytics tracking
- [ ] Add PWA features
- [ ] Add dark mode
- [ ] Add multi-language support
- [ ] Add payment gateway integration (Stripe, PayPal)
- [ ] Add social media login
- [ ] Add product recommendations

---

Happy coding! 🎉
