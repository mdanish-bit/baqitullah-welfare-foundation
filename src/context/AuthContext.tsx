import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import type { AuthUserProfile } from '../types.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: AuthUserProfile | null;
  loading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AuthUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      return;
    }
    try {
      const res = await authFetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setAuthError(null);
      } else {
        const err = await res.json().catch(() => ({ error: 'Unable to load account profile.' }));
        setAuthError(err.error || 'Unable to load account profile.');
      }
    } catch (err) {
      console.error('Auth sync error:', err);
      setAuthError('Unable to verify account session.');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await syncProfile(user);
      setLoading(false);
    });
    return () => unsub();
  }, [syncProfile]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithGoogle();
      await syncProfile(cred.user);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed.';
      setAuthError(message);
      throw err;
    }
  }, [syncProfile]);

  const signOutUser = useCallback(async () => {
    await logOut();
    setProfile(null);
    setAuthError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await syncProfile(auth.currentUser);
  }, [syncProfile]);

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, authError, signIn, signOutUser, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
