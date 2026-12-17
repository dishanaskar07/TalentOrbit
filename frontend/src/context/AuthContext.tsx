import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { User, UserProfile, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('talentorbit_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshMe = async () => {
    const token = localStorage.getItem('talentorbit_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/api/auth/me');
      setUser(res.data.user);
      setProfile(res.data.profile);
      localStorage.setItem('talentorbit_user', JSON.stringify(res.data.user));
    } catch {
      localStorage.removeItem('talentorbit_token');
      localStorage.removeItem('talentorbit_user');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshMe();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('talentorbit_token', res.data.access_token);
    localStorage.setItem('talentorbit_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    await refreshMe();
  };

  const register = async (fullName: string, email: string, password: string, role: UserRole) => {
    const res = await api.post('/api/auth/register', {
      full_name: fullName,
      email,
      password,
      role,
    });
    localStorage.setItem('talentorbit_token', res.data.access_token);
    localStorage.setItem('talentorbit_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    await refreshMe();
  };

  const logout = () => {
    localStorage.removeItem('talentorbit_token');
    localStorage.removeItem('talentorbit_user');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
