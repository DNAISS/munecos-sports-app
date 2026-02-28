"use client";

import { createContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // Mock login/logout for demonstration
  login: (role: 'customer' | 'admin') => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, you'd use Firebase's onAuthStateChanged here.
    // For now, we'll just simulate a loading state and no user.
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const login = (role: 'customer' | 'admin') => {
    setLoading(true);
    setTimeout(() => {
      const mockUser: User = {
        uid: role === 'admin' ? 'admin123' : 'customer456',
        email: role === 'admin' ? 'admin@munecos.com' : 'customer@example.com',
        displayName: role === 'admin' ? 'Admin User' : 'Customer Joe',
        photoURL: 'https://picsum.photos/seed/avatar/100/100',
        role,
      };
      setUser(mockUser);
      setLoading(false);
    }, 500);
  };

  const logout = () => {
    setLoading(true);
    setTimeout(() => {
      setUser(null);
      setLoading(false);
    }, 500);
  };

  if (loading && typeof window !== 'undefined') {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
           <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-primary animate-bounce"
          >
            <path d="m14.23 6.05 4.72 2.03-3.03 6.53-4.73-2.03 3.04-6.53Z" />
            <path d="M5.22 17.29 2 15.26l3.03-6.53 4.73 2.03-4.54 6.53Z" />
            <path d="m11.16 22-3.04-6.53 4.73-2.03 3.03 6.53-4.72 2.03Z" />
          </svg>
          <p className="text-muted-foreground">Loading Muñecos Sports...</p>
        </div>
      </div>
    )
  }

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
