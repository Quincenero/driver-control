// src/context/AuthProvider.jsx
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import api from '../api/axiosConfig';
import { tokenStore } from '../api/tokenStore';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStore.get());
  const [authChecked, setAuthChecked] = useState(() => !tokenStore.get());

  const hasFetchedMeRef = useRef(false);
  const loading = Boolean(token) && !authChecked;

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
    setAuthChecked(true);
  }, []);

  // Escuchar expiración disparada por el interceptor de axios
  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('auth:expired', handler);
    return () => window.removeEventListener('auth:expired', handler);
  }, [logout]);

  // Cargar perfil solo al montar si existe un token previo
  useEffect(() => {
    if (!token || hasFetchedMeRef.current) return;
    hasFetchedMeRef.current = true;

    const controller = new AbortController();
    let canceled = false;

    (async () => {
      try {
        const res = await api.get('/auth/me', { signal: controller.signal });
        if (!canceled) {
          setUser(res.data.user);
        }
      } catch (err) {
        if (canceled || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        if (import.meta.env.DEV) {
          console.error('Error al cargar usuario:', err);
        }
        if (!canceled) {
          logout();
        }
      } finally {
        if (!canceled) {
          setAuthChecked(true);
        }
      }
    })();

    return () => {
      canceled = true;
      controller.abort();
    };
  }, [token, logout]);

  const applySession = useCallback((data) => {
    const { token: newToken, user: newUser } = data;
    tokenStore.set(newToken);
    setToken(newToken);
    setUser(newUser);
    setAuthChecked(true);
    return newUser;
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return applySession(res.data);
  }, [applySession]);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    return applySession(res.data);
  }, [applySession]);

  const updateProfile = useCallback(async (data) => {
    const res = await api.put('/auth/profile', data);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const forgotPassword = useCallback(async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  }, []);

  const resetPassword = useCallback(async (resetToken, password) => {
    const res = await api.put(`/auth/reset-password/${resetToken}`, { password });
    return applySession(res.data);
  }, [applySession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      token,
      login,
      register,
      logout,
      updateProfile,
      forgotPassword,
      resetPassword,
    }),
    [
      user,
      loading,
      token,
      login,
      register,
      logout,
      updateProfile,
      forgotPassword,
      resetPassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};