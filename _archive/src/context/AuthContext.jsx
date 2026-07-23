import React, { createContext, useState, useEffect, useContext } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          // Refresh profile in background
          const role = JSON.parse(savedUser).role;
          const endpoint = (role === 'admin' || role === 'manager') ? '/admin/dashboard' : '/student/profile';
          const { data } = await apiClient.get(endpoint);
          
          if (data.success) {
            const updatedUser = {
              ...JSON.parse(savedUser),
              profile: (role === 'admin' || role === 'manager') ? data.data : data.data
            };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        } catch (error) {
          console.error('Session validation failed:', error.message);
          // If profile fetch fails due to token, interceptor handles it
        }
      }
      setLoading(false);
    };

    initializeAuth();

    // Listen for forced logouts from axios interceptor
    const handleForceLogout = () => {
      setUser(null);
      localStorage.clear();
    };

    window.addEventListener('auth-logout', handleForceLogout);
    return () => window.removeEventListener('auth-logout', handleForceLogout);
  }, []);

  const login = async (username, password) => {
    try {
      const { data } = await apiClient.post('/auth/login', { username, password });
      if (data.success) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        return { success: true, role: data.user.role };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.'
      };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Logout error on server:', error.message);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const updateProfilePhoto = async (file) => {
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const { data } = await apiClient.post('/student/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (data.success) {
        const updatedUser = { ...user };
        updatedUser.profile.profilePhoto = data.photoUrl;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload photo'
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateProfilePhoto,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin' || user?.role === 'manager',
    isManager: user?.role === 'manager'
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
