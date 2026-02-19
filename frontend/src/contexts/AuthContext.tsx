'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: any;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
  checkAuthStatus: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();

  const checkAuthStatus = () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = parts[1];
          const decodedPayload = JSON.parse(atob(payload));
          setUser({
            id: decodedPayload.sub,
            provider: decodedPayload.provider || 'email'
          });
        }
      } catch (error) {
        console.error('Token decode error:', error);
      }
    }
    setLoading(false);
  };

  const login = (token: string) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('token', token);
    checkAuthStatus();
  };

  const logout = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
    localStorage.removeItem('authProvider');
    setUser(null);
    router.push('/login');
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      checkAuthStatus();
    }
  }, [isClient]);

  // Don't render children until client-side is ready
  if (!isClient) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkAuthStatus }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
