import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
  items: JSON.parse(localStorage.getItem('cartItems')) || [],
  total: JSON.parse(localStorage.getItem('cartTotal')) || 0,

  addItem: (product, quantity = 1) => {
    const { items } = get();
    const existingItem = items.find(item => item.id === product.id);

    let newItems;
    if (existingItem) {
      newItems = items.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newItems = [...items, { ...product, quantity }];
    }

    const newTotal = newItems.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );

    localStorage.setItem('cartItems', JSON.stringify(newItems));
    localStorage.setItem('cartTotal', JSON.stringify(newTotal));
    set({ items: newItems, total: newTotal });
  },

  removeItem: (productId) => {
    const { items } = get();
    const newItems = items.filter(item => item.id !== productId);
    const newTotal = newItems.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );

    localStorage.setItem('cartItems', JSON.stringify(newItems));
    localStorage.setItem('cartTotal', JSON.stringify(newTotal));
    set({ items: newItems, total: newTotal });
  },

  updateQuantity: (productId, quantity) => {
    const { items } = get();
    const newItems = items.map(item =>
      item.id === productId
        ? { ...item, quantity: Math.max(1, quantity) }
        : item
    );

    const newTotal = newItems.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );

    localStorage.setItem('cartItems', JSON.stringify(newItems));
    localStorage.setItem('cartTotal', JSON.stringify(newTotal));
    set({ items: newItems, total: newTotal });
  },

  clearCart: () => {
    localStorage.removeItem('cartItems');
    localStorage.removeItem('cartTotal');
    set({ items: [], total: 0 });
  },

  getItemCount: () => {
    const { items } = get();
    return items.reduce((count, item) => count + item.quantity, 0);
  },
}));
