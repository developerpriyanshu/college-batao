import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    // ── Restore session on mount ───────────────────────────────
    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        const stored = localStorage.getItem('admin_user');
        if (token && stored) {
            try {
                setAdmin(JSON.parse(stored));
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            } catch {
                localStorage.removeItem('admin_token');
                localStorage.removeItem('admin_user');
            }
        }
        setLoading(false);
    }, []);

    // ── Axios interceptor — auto logout on 401 ────────────────
    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    clearSession();
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        );
        return () => api.interceptors.response.eject(interceptor);
    }, []);

    const saveSession = (token, adminData) => {
        localStorage.setItem('admin_token', token);
        localStorage.setItem('admin_user', JSON.stringify(adminData));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setAdmin(adminData);
    };

    const clearSession = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        delete api.defaults.headers.common['Authorization'];
        setAdmin(null);
    };

    // ── Login ──────────────────────────────────────────────────
    const login = useCallback(async (email, password) => {
        try {
            const { data } = await api.post('/api/admin/auth/login', { email, password });
            if (data.success) saveSession(data.token, data.admin);
            return data;
        } catch (err) {
            return {
                success: false,
                message: err?.response?.data?.message || 'Login failed. Please try again.',
            };
        }
    }, []);

    // ── Logout ─────────────────────────────────────────────────
    const logout = useCallback(async () => {
        try {
            await api.post('/api/admin/auth/logout');
        } catch {
            // Ignore — clear session regardless
        } finally {
            clearSession();
        }
    }, []);

    // ── Forgot Password ───────────────────────────────────────
    const forgotPassword = useCallback(async (email) => {
        try {
            const { data } = await api.post('/api/admin/auth/forgot-password', { email });
            return data;
        } catch (err) {
            return {
                success: false,
                message: err?.response?.data?.message || 'Failed to send reset email.',
            };
        }
    }, []);

    // ── Reset Password ────────────────────────────────────────
    const resetPassword = useCallback(async (token, newPassword) => {
        try {
            const { data } = await api.post(`/api/admin/auth/reset-password/${token}`, { newPassword });
            return data;
        } catch (err) {
            return {
                success: false,
                message: err?.response?.data?.message || 'Failed to reset password.',
            };
        }
    }, []);

    // ── Change Password ───────────────────────────────────────
    const changePassword = useCallback(async (currentPassword, newPassword) => {
        try {
            const { data } = await api.put('/api/admin/auth/change-password', { currentPassword, newPassword });
            return data;
        } catch (err) {
            return {
                success: false,
                message: err?.response?.data?.message || 'Failed to change password.',
            };
        }
    }, []);

    return (
        <AuthContext.Provider value={{
            admin, loading,
            login, logout,
            forgotPassword, resetPassword, changePassword,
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