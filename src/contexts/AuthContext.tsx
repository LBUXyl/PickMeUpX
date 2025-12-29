'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockAuth, User } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<User>;
  signInWithOutlook: () => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      mockAuth.currentUser = parsedUser;
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const user = await mockAuth.signInWithEmailAndPassword(email, password);
    setUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    return user;
  };

  const signUp = async (email: string, password: string) => {
    const user = await mockAuth.createUserWithEmailAndPassword(email, password);
    setUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    return user;
  };

  const signOut = async () => {
    await mockAuth.signOut();
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const resetPassword = async (email: string) => {
    await mockAuth.sendPasswordResetEmail(email);
  };

  const signInWithGoogle = async () => {
    // Mock Google sign-in - creates a parent user
    const googleUser: User = {
      uid: 'google_' + Date.now().toString(),
      email: 'google.user@gmail.com',
      role: 'Parent',
      displayName: 'Google User'
    };
    setUser(googleUser);
    localStorage.setItem('currentUser', JSON.stringify(googleUser));
    return googleUser;
  };

  const signInWithOutlook = async () => {
    // Mock Outlook/Microsoft sign-in - creates a parent user
    const outlookUser: User = {
      uid: 'outlook_' + Date.now().toString(),
      email: 'outlook.user@outlook.com',
      role: 'Parent',
      displayName: 'Outlook User'
    };
    setUser(outlookUser);
    localStorage.setItem('currentUser', JSON.stringify(outlookUser));
    return outlookUser;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, resetPassword, signInWithGoogle, signInWithOutlook }}>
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
