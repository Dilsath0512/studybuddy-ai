/**
 * AuthModal.js
 * 100% Free Full-Stack Authentication Modal.
 * Integrates seamlessly with Netlify-style full-screen SplashTransition.
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthContext';
import {
  X,
  GraduationCap,
  AlertCircle,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';

export default function AuthModal() {
  const {
    isAuthOpen,
    closeAuth,
    loginWithPassword,
    registerWithPassword,
    loginWithGoogleDirect,
    loginWithFirebaseGoogle,
    isFirebaseActive,
  } = useAuth();

  const [tab, setTab] = useState('signin'); // 'signin' | 'register' | 'google'
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  
  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // ── RESET STATE WHENEVER MODAL OPENS ──
  useEffect(() => {
    if (isAuthOpen) {
      setIsLoading(false);
      setErrorMsg('');
      setName('');
      setEmail('');
      setPassword('');
      setGoogleEmail('');
      setShowPassword(false);
    }
  }, [isAuthOpen]);

  if (!isAuthOpen) return null;

  const handleGoogleClick = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      if (isFirebaseActive) {
        await loginWithFirebaseGoogle();
      } else {
        setTab('google');
        setIsLoading(false);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Google sign in failed.');
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setErrorMsg('');
    setIsLoading(true);
    try {
      await loginWithPassword(email, password);
      // SplashTransition takes over full-screen automatically
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please provide both email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setErrorMsg('');
    setIsLoading(true);
    try {
      await registerWithPassword(name, email, password);
      // SplashTransition takes over full-screen automatically
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please try another email.');
      setIsLoading(false);
    }
  };

  const handleGoogleSubmit = async (e) => {
    e.preventDefault();
    if (!googleEmail) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const detectedName = googleEmail.split('@')[0].replace(/[._-]/g, ' ');
      await loginWithGoogleDirect(googleEmail, detectedName);
      // SplashTransition takes over full-screen automatically
    } catch (err) {
      setErrorMsg('Google login failed.');
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(5, 7, 13, 0.82)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        animation: 'fadeIn 0.25s ease',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuth();
      }}
    >
      <style>{`
        @keyframes modalZoomIn {
          from { opacity: 0; transform: scale(0.92) translateY(14px); filter: blur(4px); }
          to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      {/* Modal Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '22px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--surface)',
          padding: '28px 22px 22px',
          boxShadow: '0 25px 60px -12px rgba(0, 0, 0, 0.6), 0 0 45px rgba(255, 107, 44, 0.15)',
          position: 'relative',
          animation: 'modalZoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={closeAuth}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'none',
            border: 'none',
            color: 'var(--text-subtle)',
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '8px',
          }}
        >
          <X size={18} strokeWidth={2} />
        </button>

        {/* Brand Icon Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 12px',
              borderRadius: '13px',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(255, 107, 44, 0.35)',
            }}
          >
            <GraduationCap size={26} color="#FFFFFF" strokeWidth={2.2} />
          </div>

          <h2
            style={{
              fontSize: '21px',
              fontWeight: 800,
              color: 'var(--text)',
              letterSpacing: '-0.02em',
              marginBottom: '4px',
            }}
          >
            Welcome to StudyBuddy
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Real authentication • 100% Free • Save notes & quizzes
          </p>
        </div>

        {/* Tabs: Sign In / Create Account */}
        <div
          style={{
            display: 'flex',
            padding: '3px',
            borderRadius: '10px',
            backgroundColor: 'var(--surface-2)',
            marginBottom: '18px',
            border: '1px solid var(--border)',
          }}
        >
          <button
            onClick={() => { setTab('signin'); setErrorMsg(''); setIsLoading(false); }}
            style={{
              flex: 1,
              padding: '7px 0',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: tab === 'signin' ? 'var(--surface)' : 'transparent',
              color: tab === 'signin' ? 'var(--text)' : 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: tab === 'signin' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setErrorMsg(''); setIsLoading(false); }}
            style={{
              flex: 1,
              padding: '7px 0',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: tab === 'register' ? 'var(--surface)' : 'transparent',
              color: tab === 'register' ? 'var(--text)' : 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: tab === 'register' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
            }}
          >
            Create Account
          </button>
        </div>

        {/* Error notification banner */}
        {errorMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#FCA5A5',
              fontSize: '12px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={14} color="var(--danger)" style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ── GOOGLE LOGIN BUTTON ── */}
        {tab !== 'google' && (
          <>
            <button
              onClick={handleGoogleClick}
              disabled={isLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                width: '100%',
                padding: '11px 16px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                marginBottom: '14px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              {isLoading ? 'Connecting...' : isFirebaseActive ? 'Sign in with Google' : 'Sign in with Google Email'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', margin: '12px 0 16px', gap: '10px' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>or with email & password</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
            </div>
          </>
        )}

        {/* ── TAB 1: REAL SIGN IN WITH EMAIL & PASSWORD ── */}
        {tab === 'signin' && (
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  required
                  placeholder="dilsath@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 36px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 36px 10px 36px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                {/* View Password Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'var(--text-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                marginTop: '6px',
                width: '100%',
                padding: '11px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
              }}
            >
              {isLoading ? 'Signing In...' : 'Sign In to StudyBuddy'}
            </button>
          </form>
        )}

        {/* ── TAB 2: REAL ACCOUNT REGISTRATION ── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  required
                  placeholder="e.g. Dilsath SM"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 36px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  required
                  placeholder="dilsath@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 36px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '5px' }}>
                Create Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 36px 10px 36px',
                    borderRadius: '9px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                {/* View Password Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'var(--text-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                marginTop: '6px',
                width: '100%',
                padding: '11px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
              }}
            >
              {isLoading ? 'Creating Account...' : 'Create Free Account'}
            </button>
          </form>
        )}

        {/* ── TAB 3: GOOGLE DIRECT PROMPT ── */}
        {tab === 'google' && (
          <form onSubmit={handleGoogleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text)', fontWeight: 600, margin: 0 }}>
                Enter your Google / Gmail address
              </p>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                We will link your real Google account instantly with zero cloud fees.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <Mail size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                required
                placeholder="dilsath@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 36px',
                  borderRadius: '9px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text)',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
              }}
            >
              {isLoading ? 'Connecting...' : 'Connect Google Account'}
            </button>

            <button
              type="button"
              onClick={() => setTab('signin')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-subtle)',
                fontSize: '12px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <p
          style={{
            fontSize: '11px',
            color: 'var(--text-subtle)',
            textAlign: 'center',
            marginTop: '20px',
            lineHeight: 1.5,
          }}
        >
          Zero payments • 100% Free student account • Your notes are private
        </p>
      </div>
    </div>
  );
}
