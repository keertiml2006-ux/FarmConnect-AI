import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem('fc_token') || sessionStorage.getItem('fc_token') || null
  );
  const [isLoading, setIsLoading] = useState(true);

  // Load current user profile from token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('fc_token') || sessionStorage.getItem('fc_token');
      if (storedToken) {
        try {
          const profile = await api.getCurrentUser();
          setUser(profile);
          setToken(storedToken);
        } catch (err) {
          console.warn('Session expired or invalid token:', err.message);
          logout();
        }
      }
      setIsLoading(false);
    };

    initializeAuth();

    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('farmconnect:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('farmconnect:unauthorized', handleUnauthorized);
  }, []);

  const login = async (identifier, password, rememberMe = false) => {
    setIsLoading(true);
    try {
      const res = await api.login(identifier, password, rememberMe);
      const { access_token, user: loggedUser } = res;

      if (rememberMe) {
        localStorage.setItem('fc_token', access_token);
        sessionStorage.removeItem('fc_token');
      } else {
        sessionStorage.setItem('fc_token', access_token);
        localStorage.removeItem('fc_token');
      }

      setToken(access_token);
      setUser(loggedUser);
      setIsLoading(false);
      return loggedUser;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const res = await api.register(userData);
      setIsLoading(false);
      // Explicitly DO NOT auto-login to dashboard per Step 1 requirement
      return res.user || res;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('fc_token');
    sessionStorage.removeItem('fc_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const profile = await api.getCurrentUser();
      setUser(profile);
      return profile;
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
      return null;
    }
  };

  const value = {
    user,
    token,
    role: user?.role || null,
    isAuthenticated: Boolean(user && token),
    isLoading,
    login,
    register,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
