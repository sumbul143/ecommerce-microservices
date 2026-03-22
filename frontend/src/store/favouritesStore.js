import { create } from 'zustand';

export const useFavouritesStore = create((set, get) => ({
  favourites: JSON.parse(localStorage.getItem('favourites')) || [],

  addToFavourites: (product) => {
    const { favourites } = get();
    const exists = favourites.find(item => item.id === product.id);

    let newFavourites;
    if (!exists) {
      newFavourites = [...favourites, product];
      localStorage.setItem('favourites', JSON.stringify(newFavourites));
      set({ favourites: newFavourites });
    }
  },

  removeFromFavourites: (productId) => {
    const { favourites } = get();
    const newFavourites = favourites.filter(item => item.id !== productId);
    localStorage.setItem('favourites', JSON.stringify(newFavourites));
    set({ favourites: newFavourites });
  },

  isFavourite: (productId) => {
    const { favourites } = get();
    return favourites.some(item => item.id === productId);
  },

  clearFavourites: () => {
    localStorage.removeItem('favourites');
    set({ favourites: [] });
  },
}));
