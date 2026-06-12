import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';

interface User { id: string; name: string; email: string; role: string; }

interface AuthContextType {
  user: User | null; token: string | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null, token: null, loading: true,
  login: async () => {}, register: async () => {}, logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('safesphere_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) { setLoading(false); return; }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data);
      } catch {
        localStorage.removeItem('safesphere_token');
        localStorage.removeItem('safesphere_refresh_token');
        setToken(null);
      } finally { setLoading(false); }
    };
    fetchUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, refreshToken, user: u } = res.data.data;
    localStorage.setItem('safesphere_token', t);
    localStorage.setItem('safesphere_refresh_token', refreshToken);
    setToken(t); setUser(u);
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    const res = await api.post('/auth/register', { name, email, password, role });
    const { token: t, refreshToken, user: u } = res.data.data;
    localStorage.setItem('safesphere_token', t);
    localStorage.setItem('safesphere_refresh_token', refreshToken);
    setToken(t); setUser(u);
  };

  const logout = () => {
    api.post('/auth/logout', { refreshToken: localStorage.getItem('safesphere_refresh_token') }).catch(() => {});
    localStorage.removeItem('safesphere_token');
    localStorage.removeItem('safesphere_refresh_token');
    setToken(null); setUser(null);
  };

  return <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuthContext = () => useContext(AuthContext);
