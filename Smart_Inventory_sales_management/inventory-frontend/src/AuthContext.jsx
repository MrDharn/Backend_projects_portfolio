import { createContext, useContext, useState } from 'react';
import { api, decodeJwt } from './api';

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(readUser());

  async function login(email, password) {
    const res = await api('/auth/login', { method: 'POST', body: { email, password } });
    const t = res.token || res.createToken || res.data?.token || res.data?.createToken || res.accessToken;
    if (!t) throw new Error('Login succeeded but no token was returned.');
    const claims = decodeJwt(t);
    const u = res.user || res.data?.user || res.data || {};
    const profile = {
      username: u.username || claims.username || claims.name || email.split('@')[0],
      email: u.email || email,
      role: (u.role || claims.role || 'user').toLowerCase(),
    };
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(profile));
    setToken(t);
    setUser(profile);
  }

  function register(body) {
    return api('/auth/register', { method: 'POST', body });
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  const value = { token, user, isAdmin: user?.role === 'admin', login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
