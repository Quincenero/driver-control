// hooks/useComfortMode.js
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'comfort-mode';

const readInitialComfortMode = () => {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

export function useComfortMode() {
  const [enabled, setEnabled] = useState(readInitialComfortMode);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('comfort-mode', enabled);
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        if (enabled) {
          window.localStorage.setItem(STORAGE_KEY, '1');
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        // Ignora errores si el almacenamiento no está disponible
      }
    }
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  return { enabled, toggle, setEnabled };
}