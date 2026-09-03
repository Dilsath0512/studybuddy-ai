/**
 * components/LoadingSkeleton.js — Pixar-style Cute Mascot AI Reading Animation.
 * Features:
 * 1. Adorable animated scholar owl mascot with ambient glow & floating sparks.
 * 2. Stage transitions: READING MATERIAL -> EXTRACTING CONCEPTS -> CRAFTING QUIZ.
 * 3. Live animated progress bar with percentage counter.
 * 4. Funny & relatable student study status messages to make waiting delightful!
 */

'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Brain, BookOpen, CheckCircle2, Zap } from 'lucide-react';

const STAGES = [
  { label: 'READING YOUR MATERIAL', icon: BookOpen, color: '#FF6B2C' },
  { label: 'EXTRACTING EXAM CONCEPTS', icon: Zap, color: '#A855F7' },
  { label: 'CRAFTING ACTIVE RECALL QUIZ', icon: Brain, color: '#3B82F6' },
  { label: 'POLISHING YOUR STUDY CHEAT-SHEET', icon: Sparkles, color: '#10B981' },
];

const FUNNY_MESSAGES = [
  'Reading through every page so you don\'t have to pull an all-nighter...',
  'Finding sneaky exam traps and turning them into clear quiz questions...',
  'Translating dense professor jargon into crystal-clear notes...',
  'Brewing smart active recall flashpoints for your brain...',
  'Organizing high-yield takeaways for maximum exam retention...',
  'Almost ready! Grab your coffee ☕ — revision is going to be effortless!',
];

export default function LoadingSkeleton({ fileName = 'Your Study Material' }) {
  const [progress, setProgress] = useState(12);
  const [stageIndex, setStageIndex] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  // Smooth simulated progress from 12% up to 96%
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return 96;
        const jump = Math.floor(Math.random() * 6) + 3;
        const next = Math.min(96, prev + jump);

        // Update stages based on progress
        if (next > 75) setStageIndex(3);
        else if (next > 50) setStageIndex(2);
        else if (next > 25) setStageIndex(1);
        else setStageIndex(0);

        return next;
      });
    }, 850);

    // Rotate fun study tips every 3.2 seconds
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % FUNNY_MESSAGES.length);
    }, 3200);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
  }, []);

  const CurrentStage = STAGES[stageIndex];
  const StageIcon = CurrentStage.icon;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '36px 16px 28px',
        position: 'relative',
        overflow: 'hidden',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      <style>{`
        @keyframes mascotHover {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(1deg); }
        }
        @keyframes haloPulse {
          0%, 100% { transform: scale(0.95); opacity: 0.5; }
          50% { transform: scale(1.15); opacity: 0.85; }
        }
        @keyframes sparkleRotate {
          0% { transform: rotate(0deg) scale(0.9); }
          50% { transform: rotate(180deg) scale(1.1); }
          100% { transform: rotate(360deg) scale(0.9); }
        }
        @keyframes tipFade {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Ambient Glow behind mascot */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(255, 107, 44, 0.18) 50%, transparent 70%)',
          filter: 'blur(45px)',
          animation: 'haloPulse 3s ease-in-out infinite',
          pointerEvents: 'none',
        }}
      />

      {/* ── ADORABLE SCHOLAR OWL MASCOT ── */}
      <div
        style={{
          position: 'relative',
          width: '150px',
          height: '150px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src="/studybuddy-mascot.png"
          alt="StudyBuddy Reading Mascot"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: '24px',
            animation: 'mascotHover 3s ease-in-out infinite',
            filter: 'drop-shadow(0 12px 24px rgba(255, 107, 44, 0.35))',
          }}
        />

        {/* Floating Sparkles around mascot */}
        <div
          style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 107, 44, 0.15)',
            border: '1px solid rgba(255, 107, 44, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'sparkleRotate 4s linear infinite',
          }}
        >
          <Sparkles size={15} color="#FF6B2C" />
        </div>
      </div>

      {/* ── STAGE BADGE ── */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          borderRadius: '9999px',
          border: `1px solid ${CurrentStage.color}40`,
          backgroundColor: `${CurrentStage.color}15`,
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.08em',
          color: CurrentStage.color,
          marginBottom: '10px',
          transition: 'all 0.3s ease',
        }}
      >
        <StageIcon size={13} color={CurrentStage.color} />
        <span>{CurrentStage.label}</span>
      </div>

      {/* ── DOCUMENT TITLE ── */}
      <h2
        style={{
          fontSize: 'clamp(18px, 3.5vw, 24px)',
          fontWeight: 800,
          color: 'var(--text)',
          letterSpacing: '-0.02em',
          margin: '0 0 18px',
          maxWidth: '520px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ') || 'Study Notes'}
      </h2>

      {/* ── PROGRESS BAR WITH PERCENTAGE ── */}
      <div style={{ width: '100%', maxWidth: '420px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Progress Track */}
          <div
            style={{
              flex: 1,
              height: '8px',
              borderRadius: '9999px',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
              overflow: 'hidden',
              padding: '1px',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #A855F7 0%, #FF6B2C 60%, #10B981 100%)',
                borderRadius: '9999px',
                transition: 'width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
                boxShadow: '0 0 12px rgba(255, 107, 44, 0.6)',
              }}
            />
          </div>

          {/* Percentage Counter */}
          <span
            style={{
              fontSize: '13px',
              fontWeight: 800,
              fontFamily: 'monospace',
              color: 'var(--text)',
              minWidth: '36px',
              textAlign: 'right',
            }}
          >
            {progress}%
          </span>
        </div>
      </div>

      {/* ── ROTATING FUNNY & HELPFUL STUDENT TIPS ── */}
      <div style={{ minHeight: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p
          key={messageIndex}
          style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            margin: 0,
            maxWidth: '460px',
            lineHeight: 1.5,
            animation: 'tipFade 0.4s ease forwards',
          }}
        >
          {FUNNY_MESSAGES[messageIndex]}
        </p>
      </div>

      {/* Security note footer */}
      <p style={{ fontSize: '11px', color: 'var(--text-subtle)', marginTop: '20px', marginBottom: 0 }}>
        Powered by Google Gemini 3.6 Flash · 100% Private in-memory processing
      </p>
    </div>
  );
}
