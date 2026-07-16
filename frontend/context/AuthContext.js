import React, { createContext, useState, useEffect } from 'react';
import api from '../lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then(res=>setUser(res.data.data)).catch(()=>setUser(null)).finally(()=>setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.data.user);
    return res.data.data.user;
  }

  async function register(data) {
    const res = await api.post('/auth/register', data);
    const { user: newUser } = res.data.data;
    setUser(newUser);
    return newUser;
  }

  async function updateProfile(data) {
    const res = await api.put('/auth/me', data);
    const updatedUser = res.data.data;
    setUser(updatedUser);
    return updatedUser;
  }

  async function logout() {
    try { await api.post('/auth/logout'); } catch (_) {}
    setUser(null);

    // A hard replace guarantees the same logout behavior from every route,
    // clears in-memory page state, and prevents Back from reopening a
    // protected screen with stale UI.
    if (typeof window !== 'undefined') window.location.replace('/');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
