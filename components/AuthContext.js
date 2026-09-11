/**
 * components/AuthContext.js
 * Bridges Firebase Google Authentication & Local Database Authentication.
 * Features full-screen Netlify-style Splash Transition on Sign In & Sign Out.
 * Synchronizes user profiles and statistics with the server database.
 */

'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth, googleProvider, isConfigured } from '@/lib/firebase';
import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';
import SplashTransition from '@/components/SplashTransition';

const AuthContext = createContext({
  user: null,
  isAuthOpen: false,
  openAuth: () => {},
  closeAuth: () => {},
  loginWithPassword: async () => {},
  registerWithPassword: async () => {},
  loginWithGoogleDirect: async () => {},
  loginWithFirebaseGoogle: async () => {},
  logout: () => {},
  isFirebaseActive: false,
  mounted: false,
});

import { getUserHistory, clearActiveSessionState } from '@/lib/userStorage';

const SESSION_KEY = 'studybuddy_active_user';

// Helper to sync user and stats with the server database
async function syncUserWithServer(userData) {
  if (!userData || !userData.email) return;
  try {
    let stats = null;
    try {
      const history = getUserHistory(userData);
      const totalQuizzes = history.reduce((acc, curr) => acc + (curr.quiz?.length || 0), 0);
      const totalPoints = history.reduce((acc, curr) => acc + (curr.keyPoints?.length || 0), 0);
      stats = {
        documents: history.length,
        quizzes: totalQuizzes,
        keyPoints: totalPoints,
      };
    } catch (_) {}

    await fetch('/api/auth/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        avatar: userData.avatar,
        provider: userData.provider || 'google',
        stats,
      }),
    });
  } catch (err) {
    // Non-blocking sync
    console.warn('User sync notice:', err.message);
  }
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // Netlify-style Loading Splash state
  const [splash, setSplash] = useState({
    active: false,
    type: 'signin',
    userName: 'Scholar',
    userInitial: 'D',
  });

  useEffect(() => {
    // 1. Immediately hydrate cached user to eliminate unauthenticated flash
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && (parsed.id || parsed.email)) {
          setUser(parsed);
        }
      }
    } catch (_) {}

    if (isConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          const userData = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            email: firebaseUser.email,
            avatar: firebaseUser.photoURL,
            provider: 'firebase_google',
          };
          setUser(userData);
          localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
          syncUserWithServer(userData);
        } else {
          try {
            const stored = localStorage.getItem(SESSION_KEY);
            if (stored) {
              const parsed = JSON.parse(stored);
              if (parsed && parsed.provider && parsed.provider !== 'firebase_google') {
                setUser(parsed);
                syncUserWithServer(parsed);
              } else {
                setUser(null);
                localStorage.removeItem(SESSION_KEY);
              }
            } else {
              setUser(null);
            }
          } catch (_) {
            setUser(null);
          }
        }
        setMounted(true);
      });
      return () => unsubscribe();
    } else {
      setMounted(true);
    }
  }, []);

  const openAuth = () => setIsAuthOpen(true);
  const closeAuth = () => setIsAuthOpen(false);

  // Helper to trigger Netlify-style Sign-In Splash Transition
  const triggerSignInSplash = (userData) => {
    setIsAuthOpen(false);
    const initial = (userData.name || userData.email || 'D').trim().charAt(0).toUpperCase();
    const shortName = userData.name ? userData.name.split(' ')[0] : 'Scholar';

    setSplash({
      active: true,
      type: 'signin',
      userName: shortName,
      userInitial: initial,
    });
  };

  const handleSplashComplete = () => {
    if (splash.type === 'signin') {
      setSplash((prev) => ({ ...prev, active: false }));
      router.push('/dashboard');
    } else {
      setSplash((prev) => ({ ...prev, active: false }));
      router.push('/');
    }
  };

  // Real Google Sign-In with Official Firebase Popup Dialog
  const loginWithFirebaseGoogle = async () => {
    if (isConfigured && auth && googleProvider) {
      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;
      const userData = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
        email: firebaseUser.email,
        avatar: firebaseUser.photoURL,
        provider: 'firebase_google',
      };
      setUser(userData);
      localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
      syncUserWithServer(userData);
      triggerSignInSplash(userData);
      return userData;
    } else {
      throw new Error('Firebase is not configured yet. Please add your Firebase keys in .env.local');
    }
  };

  // Real Login with Email & Password (backend API)
  const loginWithPassword = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }
    setUser(data.user);
    localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
    syncUserWithServer(data.user);
    triggerSignInSplash(data.user);
    return data.user;
  };

  // Real Registration with Name, Email & Password (backend API)
  const registerWithPassword = async (name, email, password) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }
    setUser(data.user);
    localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
    syncUserWithServer(data.user);
    triggerSignInSplash(data.user);
    return data.user;
  };

  // Direct Google fallback
  const loginWithGoogleDirect = async (googleEmail, googleName) => {
    const email = googleEmail || 'dilsath@gmail.com';
    const name = googleName || email.split('@')[0];
    const activeUser = {
      id: 'google_' + Date.now(),
      name,
      email,
      provider: 'google',
    };
    setUser(activeUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(activeUser));
    syncUserWithServer(activeUser);
    triggerSignInSplash(activeUser);
    return activeUser;
  };

  // Logout with Netlify-style Sign-Out Splash Transition
  const logout = async () => {
    if (isConfigured && auth) {
      try {
        await firebaseSignOut(auth);
      } catch (_) {}
    }
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    clearActiveSessionState();
    
    // Trigger smooth sign-out splash
    setSplash({
      active: true,
      type: 'signout',
      userName: 'Scholar',
      userInitial: 'D',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthOpen,
        openAuth,
        closeAuth,
        loginWithPassword,
        registerWithPassword,
        loginWithGoogleDirect,
        loginWithFirebaseGoogle,
        logout,
        isFirebaseActive: isConfigured,
        mounted,
      }}
    >
      {children}
      {/* Global Netlify-style Cinematic Splash Loading Screen */}
      <SplashTransition
        active={splash.active}
        type={splash.type}
        userName={splash.userName}
        userInitial={splash.userInitial}
        onComplete={handleSplashComplete}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
