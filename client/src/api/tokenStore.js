// api/tokenStore.js
const KEY = 'token';

const hasStorage = () => typeof window !== 'undefined' && Boolean(window.localStorage);

export const tokenStore = {
  get: () => {
    if (!hasStorage()) return null;
    try {
      return window.localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },

  set: (t) => {
    if (!hasStorage()) return;
    try {
      if (typeof t === 'string' && t.trim().length > 0) {
        window.localStorage.setItem(KEY, t.trim());
      } else {
        window.localStorage.removeItem(KEY);
      }
    } catch {
      // Ignora errores si el almacenamiento no está disponible
    }
  },

  clear: () => {
    if (!hasStorage()) return;
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Ignora errores si el almacenamiento no está disponible
    }
  },
};