import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('cd_token');
    const stored = localStorage.getItem('cd_user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch {
        localStorage.removeItem('cd_token');
        localStorage.removeItem('cd_user');
      }
    }
    setLoading(false);
  }, []);

  const saveSession = (token, userData) => {
    localStorage.setItem('cd_token', token);
    localStorage.setItem('cd_user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const clearSession = () => {
    localStorage.removeItem('cd_token');
    localStorage.removeItem('cd_user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const sendOTP = useCallback(async (name, email, phone, password) => {
    try {
      const { data } = await api.post('/api/users/send-otp', { name, email, phone, password });
      return data;
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Could not connect to server. Please try again.' };
    }
  }, []);

  const verifyOTP = useCallback(async (email, otp) => {
    try {
      const { data } = await api.post('/api/users/verify-otp', { email, otp });
      if (data.success) saveSession(data.token, data.user);
      return data;
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'OTP verification failed. Please try again.' };
    }
  }, []);

  const signin = useCallback(async (email, password) => {
    try {
      const { data } = await api.post('/api/users/signin', { email, password });
      if (data.success) saveSession(data.token, data.user);
      return data;
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Sign in failed. Please try again.' };
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, []);

  const forgotPassword = useCallback(async (email) => {
    try {
      const { data } = await api.post('/api/users/forgot-password', { email });
      return data;
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Failed to send reset email.' };
    }
  }, []);

  const resetPassword = useCallback(async (token, newPassword) => {
    try {
      const { data } = await api.post(`/api/users/reset-password/${token}`, { newPassword });
      return data;
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Failed to reset password.' };
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading,
      sendOTP, verifyOTP,
      signin, logout,
      forgotPassword, resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};