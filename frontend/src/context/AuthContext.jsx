import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const data = localStorage.getItem('vyntra_user');
    return data ? JSON.parse(data) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem('vyntra_user', JSON.stringify(user));
    else localStorage.removeItem('vyntra_user');
  }, [user]);

  const login = async (payload) => {
    setLoading(true);
    const { data } = await api.post('/auth/login', payload);
    localStorage.setItem('vyntra_token', data.token);
    setUser(data.user);
    setLoading(false);
    return data.user;
  };

  const signup = async (payload) => {
    setLoading(true);
    const { data } = await api.post('/auth/signup', payload);
    localStorage.setItem('vyntra_token', data.token);
    setUser(data.user);
    setLoading(false);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('vyntra_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
