/**
 * lib/firebase.js
 * Firebase Client SDK Initialization with Real Google OAuth & Account Selector.
 * 100% Free - Zero Credit Cards Required.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAsSLNAnh0fJW-1IayLZxlwMIB61QrjwFc',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'studybuddy-2bcab.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'studybuddy-2bcab',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'studybuddy-2bcab.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '791808384306',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:791808384306:web:1cac8bfbd9eb85fb010b2b',
};

// Check if Firebase keys are provided
const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app = null;
let auth = null;
let googleProvider = null;

try {
  if (isConfigured) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    // Forces Google to display the account selection screen
    googleProvider.setCustomParameters({
      prompt: 'select_account',
    });
  }
} catch (err) {
  console.warn('Firebase initialization notice:', err.message);
}

export { app, auth, googleProvider, isConfigured };

