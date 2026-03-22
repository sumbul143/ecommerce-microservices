import { create } from 'zustand';

// Extract role strings from the backend's Collection<GrantedAuthority>
// which serializes as [{"authority":"USER"}, ...] or plain strings
function parseRoles(rawRoles) {
  if (!Array.isArray(rawRoles)) return [];
  return rawRoles.map(r => (typeof r === 'string' ? r : r.authority || r.name || '')).filter(Boolean);
}

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('authToken') || null,
  roles: JSON.parse(localStorage.getItem('userRoles') || '[]'),
  isAuthenticated: !!localStorage.getItem('authToken'),

  login: (user, token, roles = []) => {
    const parsedRoles = parseRoles(roles);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('authToken', token);
    localStorage.setItem('userRoles', JSON.stringify(parsedRoles));
    set({ user, token, roles: parsedRoles, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRoles');
    set({ user: null, token: null, roles: [], isAuthenticated: false });
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  updateUser: (updates) => {
    const currentUser = JSON.parse(localStorage.getItem('user')) || {};
    const updatedUser = { ...currentUser, ...updates };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },

  // Role helpers
  hasRole: (role) => get().roles.includes(role),
  isAdmin: () => get().roles.includes('ADMIN'),
  isSupplier: () => get().roles.includes('PM') || get().roles.includes('ADMIN'),
}));
