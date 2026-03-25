"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  role: 'student' | 'counselor';
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isLoading: boolean;
  geminiApiKey: string | null;
  setGeminiApiKey: (key: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [geminiApiKey, setGeminiApiKeyInternal] = useState<string | null>(null);

  useEffect(() => {
    // Check session storage for existing session
    const storedUser = sessionStorage.getItem('authUser');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse auth user", e);
        sessionStorage.removeItem('authUser');
      }
    }

    // Load API key from local storage
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setGeminiApiKeyInternal(storedKey);
    }

    setIsLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    sessionStorage.setItem('authUser', JSON.stringify(userData));
    // Compatibility with legacy local storage used in some DB mocks
    localStorage.setItem('userId', userData.id);
    localStorage.setItem('userName', userData.name);
    localStorage.setItem('userRole', userData.role);
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('authUser');
    localStorage.clear();
    setGeminiApiKeyInternal(null);
  };

  const setGeminiApiKey = (key: string | null) => {
    setGeminiApiKeyInternal(key);
    if (key) {
      localStorage.setItem('gemini_api_key', key);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, geminiApiKey, setGeminiApiKey }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
