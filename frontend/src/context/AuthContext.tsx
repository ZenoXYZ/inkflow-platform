import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/api";
import { apiClient } from "../api/apiClient";
import { ApiError } from "../api/api";

type AuthUser = Pick<User, 'id' | 'email' | 'username' | 'role'>;

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (data: { email: string; password: string }) => Promise<void>;
  register: (data: {
    email: string;
    username: string;
    password: string;
  }) => Promise<void>;
  refreshUser: (user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    let cancelled = false;
    apiClient.users
      .me()
      .then((me) => {
          if (!cancelled) setUser(me);
        })
      .catch((err) => {
        if (!cancelled && err instanceof ApiError && err.status === 401) {
          localStorage.removeItem('token');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    
      return () => {
        cancelled = true;
      };
  }, []);

  const login = useCallback(async (data: { email: string; password: string}) => {
    const res = await apiClient.auth.login(data);
    localStorage.setItem('token', res.accessToken);
    setUser(res.user);
  }, []);

  const register = useCallback(async (data: { email: string; username: string; password: string }) => {
    const res = await apiClient.auth.register(data);
    localStorage.setItem('token', res.accessToken);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  const refreshUser = useCallback((updated: AuthUser) => {
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}