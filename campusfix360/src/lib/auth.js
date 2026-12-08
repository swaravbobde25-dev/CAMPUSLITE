import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setToken, getToken } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const refreshNotifications = useCallback(async () => {
    if (!getToken()) return;
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
    } catch {
      // silent fail on background poll
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!getToken()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const data = await api.me();
        if (active) {
          setUser(data.user);
          refreshNotifications();
        }
      } catch {
        setToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    restore();
    return () => {
      active = false;
    };
  }, [refreshNotifications]);

  // Poll notifications every 15s when logged in
  useEffect(() => {
    if (!user) return;
    const id = setInterval(refreshNotifications, 15000);
    return () => clearInterval(id);
  }, [user, refreshNotifications]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    refreshNotifications();
    return data.user;
  }, [refreshNotifications]);

  const loginDemo = useCallback(async (role) => {
    const data = await api.loginDemo(role);
    setToken(data.token);
    setUser(data.user);
    refreshNotifications();
    return data.user;
  }, [refreshNotifications]);

  const register = useCallback(async (payload) => {
    const data = await api.register(payload);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setNotifications([]);
  }, []);

  const markNotificationRead = useCallback(async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  }, []);

  return React.createElement(
    AuthContext.Provider,
    {
      value: {
        user,
        loading,
        notifications,
        login,
        loginDemo,
        register,
        logout,
        refreshNotifications,
        markNotificationRead,
      },
    },
    children
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
