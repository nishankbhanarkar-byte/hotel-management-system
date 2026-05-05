import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
        
        try {
          // Verify user still exists in the database
          const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`);
          // Preserve the token from localStorage
          const updatedUser = { ...data, token: userData.token };
          setUser(updatedUser);
          // Update stored user with latest data from server but keep the token
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (error) {
          // User doesn't exist on the server (DB was reset), clear local auth
          console.warn('User session expired or not found on server');
          localStorage.removeItem('user');
          delete axios.defaults.headers.common['Authorization'];
          setUser(null);
        }
      }
      setLoading(false);
    };
    
    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      toast.success('Login Successful');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login Failed');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    toast.success('Logged Out');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
