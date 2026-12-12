import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user || null);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async ({ email, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    if (data.session?.access_token) {
      setStoredToken(data.session.access_token);
    }
    setUser(data.user);
    return data.user;
  };

  const signup = async ({ full_name, email, password, kvkk_consent }) => {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: { full_name, email, password, kvkk_consent },
    });

    if (data.session?.access_token) {
      setStoredToken(data.session.access_token);
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on client logout
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  const deleteAccount = async () => {
    await apiRequest('/auth/account', {
      method: 'DELETE',
      body: { confirm: 'DELETE' },
    });
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, deleteAccount, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
