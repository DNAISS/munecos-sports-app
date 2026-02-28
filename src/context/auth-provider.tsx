"use client";

import { createContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/lib/types';

// Mock user "database"
const mockUsers: Record<string, User> = {
  'admin@munecos.com': {
    uid: 'admin123',
    email: 'admin@munecos.com',
    displayName: 'Admin User',
    photoURL: 'https://picsum.photos/seed/admin/100/100',
    role: 'admin',
  },
  'customer@example.com': {
    uid: 'customer456',
    email: 'customer@example.com',
    displayName: 'Customer Joe',
    photoURL: 'https://picsum.photos/seed/customer/100/100',
    role: 'customer',
  },
};

type LoginResult = 'success' | 'not-found';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string }) => Promise<LoginResult>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    // In a real app, you'd check for a session here.
    const timer = setTimeout(() => {
      setInitialLoad(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const login = async (credentials: { email: string }): Promise<LoginResult> => {
    setLoading(true);
    return new Promise(resolve => {
       setTimeout(() => {
        const foundUser = mockUsers[credentials.email.toLowerCase()];
        if (foundUser) {
          setUser(foundUser);
          resolve('success');
        } else {
          resolve('not-found');
        }
        setLoading(false);
      }, 500);
    });
  };

  const logout = () => {
    setLoading(true);
    setTimeout(() => {
      setUser(null);
      setLoading(false);
    }, 500);
  };

  if (initialLoad) {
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
            <path d="m5.22 17.29 2 15.26l3.03-6.53 4.73 2.03-4.54 6.53Z" />
            <path d="m11.16 22-3.04-6.53 4.73-2.03 3.03 6.53-4.72 2.03Z" />
          </svg>
        </div>
      </div>
    );
  }

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
