'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User, Role } from '@/types/fhir';
import { login as apiLogin } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const ROLE_REDIRECT: Record<Role, string> = {
  receptionist: '/receptionist/dashboard',
  nurse: '/nurse/dashboard',
  doctor: '/doctor/dashboard',
  lab: '/lab/dashboard',
  cashier: '/cashier/dashboard',
  manager: '/manager/dashboard',
};

const PUBLIC_PATHS = ['/login'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('medstream_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      localStorage.removeItem('medstream_user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Guard routes
  useEffect(() => {
    if (isLoading) return;
    const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p));
    if (!user && !isPublic) {
      router.replace('/login');
    }
    if (user && pathname === '/login') {
      router.replace(ROLE_REDIRECT[user.role]);
    }
    if (user && pathname === '/') {
      router.replace(ROLE_REDIRECT[user.role]);
    }
  }, [user, isLoading, pathname, router]);

  const login = useCallback(async (username: string, password: string) => {
    const { user: loggedIn } = await apiLogin(username, password);
    localStorage.setItem('medstream_user', JSON.stringify(loggedIn));
    setUser(loggedIn);
    router.push(ROLE_REDIRECT[loggedIn.role]);
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem('medstream_user');
    setUser(null);
    router.push('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
