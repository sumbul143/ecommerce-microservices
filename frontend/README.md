# Ecommerce Microservices Frontend

A modern, responsive React frontend application built with Vite, React Router, and Tailwind CSS. This application provides a complete e-commerce experience with integration to the microservices backend.

## Features

- ✅ **Product Browsing** - Browse and search for products with advanced filters
- ✅ **User Authentication** - Sign up and login functionality
- ✅ **Shopping Cart** - Add/remove items and manage quantities
- ✅ **Wishlist** - Save favorite products for later
- ✅ **Checkout** - Complete purchase process with shipping and payment
- ✅ **User Profile** - View and edit user information
- ✅ **Order History** - Track previous orders
- ✅ **Product Ratings** - View product reviews and ratings
- ✅ **Responsive Design** - Mobile-friendly interface
- ✅ **State Management** - Zustand for global state management
- ✅ **API Integration** - Axios for API communication

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and development server
- **React Router 6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - State management
- **Axios** - HTTP client
- **Lucide React** - Icon library

## Project Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── ProductCard.jsx
│   │   └── UI.jsx          # Common UI components
│   ├── pages/              # Page components
│   │   ├── HomePage.jsx
│   │   ├── ProductsPage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   ├── ProfilePage.jsx
│   │   └── FavouritesPage.jsx
│   ├── services/           # API services
│   │   ├── api.js
│   │   ├── userService.js
│   │   ├── productService.js
│   │   ├── cartService.js
│   │   ├── paymentService.js
│   │   ├── ratingService.js
│   │   └── ... (other services)
│   ├── store/              # Zustand stores
│   │   ├── authStore.js
│   │   ├── cartStore.js
│   │   ├── favouritesStore.js
│   │   └── filtersStore.js
│   ├── utils/              # Utility functions
│   │   └── helpers.js
│   ├── hooks/              # Custom React hooks
│   │   ├── useAsync.js
│   │   └── useForm.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env                    # Environment variables
├── .env.development
├── .env.production
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Installation

1. **Navigate to the frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
   - Copy `.env.development` or `.env.production` as needed
   - Update the `VITE_API_GATEWAY_URL` to match your API Gateway URL

## Development

Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:5173`

## Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## API Integration

The frontend connects to the microservices through the API Gateway at port 8888.

### API Endpoints Used

- **User Service** (Port 8081) - Authentication and user management
- **Product Service** (Port 8082) - Product listing and search
- **Order Service** (Port 8083) - Cart and order management
- **Payment Service** (Port 8084) - Payment processing
- **Search Service** (Port 8089) - Advanced product search
- **Rating Service** (Port 8088) - Product ratings and reviews
- **Favourite Service** (Port 8092) - Wishlist management
- **Inventory Service** (Port 8085) - Stock levels
- **Shipping Service** (Port 8086) - Shipping information
- **And more...**

## Authentication

The application uses JWT tokens for authentication. Tokens are stored in localStorage and automatically attached to API requests.

## State Management

Uses Zustand for managing:
- Authentication state
- Shopping cart
- Favorites/wishlist
- Product filters

## Styling

Built with Tailwind CSS for responsive, modern UI design.

## Environment Variables

### Development
```
VITE_API_GATEWAY_URL=http://localhost:8888
```

### Production
```
VITE_API_GATEWAY_URL=https://api.yourdomain.com
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Pages

1. **Home** - Featured products and promotions
2. **Products** - Browse all products with filters
3. **Product Detail** - View product details and reviews
4. **Cart** - Manage shopping cart
5. **Checkout** - Complete purchase
6. **Authentication** - Login and signup
7. **Profile** - User account and order history
8. **Wishlist** - Saved favorite items

## Contributing

To add new features, create appropriate components, services, and stores in their respective folders.

## License

This project is part of the Ecommerce Microservices architecture.
