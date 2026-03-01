import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await authAPI.getMe();
        setUser(response.data.data);
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);
      const { token, ...user } = response.data.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, message };
    }
  };

<<<<<<< HEAD
  // Step 1 of login - just validates credentials, 2FA handled in Login.js
=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);
<<<<<<< HEAD
      return { success: true, data: response.data };
=======
      const { token, ...user } = response.data.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { success: true };
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, message };
    }
  };

<<<<<<< HEAD
  // Step 2 of login - called after 2FA code is verified
  const loginWithToken = (userData) => {
    const { token, ...user } = userData;
    localStorage.setItem('token', token);
    setUser(user);
  };

=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    register,
    login,
<<<<<<< HEAD
    loginWithToken,
=======
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
<<<<<<< HEAD
};
=======
};
>>>>>>> 4b1cd1dfca1ee8ecd17f543ee5ac520242a2c98d
