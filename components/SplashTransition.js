/**
 * components/SplashTransition.js
 * Netlify-style full-screen cinematic loading splash screen.
 * Displays during Sign In and Sign Out with a pulsing glowing logo and smooth progress animation.
 */

'use client';

import { useEffect, useState } from 'react';
import { GraduationCap, Sparkles, CheckCircle2 } from 'lucide-react';

export default function SplashTransition({
  active,
  type = 'signin', // 'signin' | 'signout'
  userName = 'Scholar',
  userInitial = 'D',
  onComplete,
}) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active) {
      setStep(0);
      return;
    }

    // Step 1: Logo pulse and start progress
    const t1 = setTimeout(() => setStep(1), 300);
    // Step 2: Progress completing
    const t2 = setTimeout(() => setStep(2), 1100);
    // Step 3: Trigger navigation & fade out
    const t3 = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [active, onComplete]);

  if (!active) return null;

  const isSignIn = type === 'signin';
  const initial = (userInitial || 'D').toUpperCase();

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#07090E',
        color: '#FFFFFF',
        animation: 'splashFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}
    >
      <style>{`
        @keyframes splashFadeIn {
          from { opacity: 0; backdrop-filter: blur(0px); }
          to { opacity: 1; backdrop-filter: blur(20px); }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.9); opacity: 0.8; }
          50% { transform: scale(1.3); opacity: 0.2; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes logoFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-6px) scale(1.03); }
        }
        @keyframes progressSweep {
          0% { width: 0%; }
          50% { width: 65%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* Ambient Radial Background Glow */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 107, 44, 0.25) 0%, rgba(255, 61, 0, 0.08) 50%, transparent 70%)',
          filter: 'blur(70px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '20px',
          zIndex: 10,
        }}
      >
        {/* Pulsing Glow Rings */}
        <div style={{ position: 'relative', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '28px' }}>
          <div
            style={{
              position: 'absolute',
              width: '90px',
              height: '90px',
              borderRadius: '26px',
              border: '2px solid rgba(255, 107, 44, 0.6)',
              animation: 'pulseRing 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: '90px',
              height: '90px',
              borderRadius: '26px',
              border: '1.5px solid rgba(255, 61, 0, 0.4)',
              animation: 'pulseRing 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 0.6s',
            }}
          />

          {/* Main Glowing 'D' / Logo Badge */}
          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '24px',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 35px rgba(255, 107, 44, 0.55), 0 12px 30px rgba(0, 0, 0, 0.5)',
              animation: 'logoFloat 2.2s ease-in-out infinite',
              position: 'relative',
            }}
          >
            {isSignIn ? (
              <span style={{ fontSize: '38px', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
                {initial}
              </span>
            ) : (
              <GraduationCap size={44} color="#FFFFFF" strokeWidth={2.2} />
            )}

            <div
              style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: '#10B981',
                border: '3px solid #07090E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={12} color="#FFFFFF" />
            </div>
          </div>
        </div>

        {/* Title & Status Message */}
        <h2
          style={{
            fontSize: '24px',
            fontWeight: 800,
            color: '#FFFFFF',
            margin: '0 0 8px',
            letterSpacing: '-0.02em',
          }}
        >
          {isSignIn
            ? step === 0
              ? `Authenticating...`
              : step === 1
              ? `Welcome back, ${userName}!`
              : `Launching Workspace...`
            : step === 0
            ? `Signing Out...`
            : `See You Soon!`
          }
        </h2>

        <p
          style={{
            fontSize: '13px',
            color: '#94A3B8',
            margin: '0 0 32px',
            maxWidth: '300px',
            lineHeight: 1.5,
          }}
        >
          {isSignIn
            ? 'Preparing your AI summaries, key notes & quiz questions...'
            : 'Saving your preferences and safely logging you out...'
          }
        </p>

        {/* Netlify-style Glowing Progress Track */}
        <div
          style={{
            width: '220px',
            height: '4px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            overflow: 'hidden',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)',
          }}
        >
          <div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #FF6B2C 0%, #FF3D00 50%, #10B981 100%)',
              borderRadius: '9999px',
              animation: 'progressSweep 1.7s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
              boxShadow: '0 0 12px rgba(255, 107, 44, 0.8)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
