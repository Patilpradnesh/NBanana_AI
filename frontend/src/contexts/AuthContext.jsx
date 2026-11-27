import React, { createContext, useState, useEffect } from 'react';
import authService, { api } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await authService.getMe();
        if (data && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        // Safe to ignore on mount (means no active session)
        console.log('No active session found.');
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await authService.login(email, password);
      if (data && data.user) {
        setUser(data.user);
        // Save token in localStorage as backup if needed, though cookie is primary
        if (data.token) {
          localStorage.setItem('nb_token', data.token);
        }
        return data.user;
      }
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setIsLoading(true);
    try {
      const data = await authService.register(name, email, password);
      if (data && data.user) {
        setUser(data.user);
        if (data.token) {
          localStorage.setItem('nb_token', data.token);
        }
        return data.user;
      }
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout service failed', err);
    } finally {
      setUser(null);
      localStorage.removeItem('nb_token');
      setIsLoading(false);
    }
  };

  const isAdmin = () => user?.role === 'admin';

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    isAdmin: isAdmin(),
    login,
    register,
    logout,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
