/**
 * app/page.js — Authentic, High-Converting SaaS Landing Page.
 * 100% genuine content with dynamic live user counter and zero fake claims.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductMockup from '@/components/ProductMockup';
import { useAuth } from '@/components/AuthContext';
import {
  Sparkles,
  Zap,
  BrainCircuit,
  FileText,
  Globe,
  Download,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Users,
  Layers,
  GraduationCap,
  ExternalLink,
  LayoutDashboard,
  Cpu
} from 'lucide-react';
import Link from 'next/link';

const BENEFITS = [
  {
    icon: Zap,
    tag: 'Fast Processing',
    color: '#FF6B2C',
    title: 'Instant Note Summarization',
    desc: 'Condense complex textbooks and lecture slides into clear, structured summaries in seconds.',
  },
  {
    icon: BrainCircuit,
    tag: 'Active Recall',
    color: '#6366F1',
    title: 'Auto-Generated Quizzes',
    desc: 'Scientific active recall quizzes with instant explanations to help concepts stick for exams.',
  },
  {
    icon: Globe,
    tag: 'Multilingual',
    color: '#10B981',
    title: 'Any Language, Any Format',
    desc: 'Processes PDF, DOCX, and TXT files in English, Tamil, and over 30+ regional languages.',
  },
  {
    icon: Layers,
    tag: 'Key Concepts',
    color: '#EC4899',
    title: 'Structured Key Takeaways',
    desc: 'Extracts critical formulas, core definitions, and exam topics for quick revision.',
  },
  {
    icon: Download,
    tag: 'Offline Ready',
    color: '#3B82F6',
    title: '1-Click Offline Export',
    desc: 'Export your tailored summaries and quizzes as structured study cheat-sheets ready for review.',
  },
  {
    icon: ShieldCheck,
    tag: 'Data Privacy',
    color: '#F59E0B',
    title: 'Private & Confidential',
    desc: 'Your study material is processed securely in memory and never permanently stored on external servers.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Upload Notes or Slides',
    desc: 'Upload any lecture PDF, Word document, or text notes up to 10 MB in your workspace.',
  },
  {
    num: '02',
    title: 'Google Gemini AI Analysis',
    desc: 'Google Gemini extracts essential concepts, creates summaries, and formulates revision quizzes.',
  },
  {
    num: '03',
    title: 'Study & Test Knowledge',
    desc: 'Review structured bullet points and test your understanding with interactive quizzes.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user, openAuth } = useAuth();
  const [studentCount, setStudentCount] = useState(0);

  // Fetch genuine real-time registered student count
  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.activeStudents === 'number') {
          setStudentCount(data.activeStudents);
        }
      })
      .catch(() => {});
  }, []);

  const handleStartLearning = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      openAuth();
    }
  };

  return (
    <div className="page-transition" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Top Ambient Sunset Glow */}
      <div className="ambient-glow-top" />

      {/* Main Landing Content */}
      <div className="landing-container">
        {/* ── HERO SECTION ── */}
        <section className="hero-split">
          {/* Left Column: Headline & CTA */}
          <div style={{ flex: 1, maxWidth: '540px' }} className="animate-fade-in-up">
            {/* Pill Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '9999px',
                border: '1px solid rgba(255, 107, 44, 0.3)',
                backgroundColor: 'rgba(255, 107, 44, 0.1)',
                fontSize: '12px',
                fontWeight: 600,
                color: '#FF6B2C',
                marginBottom: '20px',
              }}
            >
              <Sparkles size={13} color="#FF6B2C" />
              <span>AI Study Companion & Notes Summarizer</span>
            </div>

            {/* Headline */}
            <h1
              style={{
                fontSize: 'clamp(32px, 5.5vw, 54px)',
                fontWeight: 900,
                lineHeight: 1.12,
                letterSpacing: '-0.035em',
                color: 'var(--text)',
                marginBottom: '18px',
              }}
            >
              Learn Smarter...
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 50%, #FF8A50 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                With AI Clarity
              </span>
            </h1>

            {/* Subheadline (Authentic, no fake claims) */}
            <p
              style={{
                fontSize: 'clamp(15px, 2.2vw, 17px)',
                lineHeight: 1.65,
                color: 'var(--text-muted)',
                marginBottom: '32px',
              }}
            >
              StudyBuddy AI transforms your lecture notes, PDFs, and textbook chapters into clear summaries, key concept breakdowns, and active recall quizzes in seconds.
            </p>

            {/* Action Buttons */}
            <div className="hero-actions" style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '32px' }}>
              <button
                onClick={handleStartLearning}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                  color: '#FFFFFF',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(255, 107, 44, 0.4)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(255, 107, 44, 0.55)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 44, 0.4)';
                }}
              >
                {user ? 'Open Student Workspace' : 'Start Learning Free'}
                <ArrowRight size={16} strokeWidth={2.4} />
              </button>

              {!user && (
                <button
                  onClick={openAuth}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '14px 22px',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <GraduationCap size={16} color="#FF6B2C" />
                  Sign In
                </button>
              )}
            </div>

            {/* Genuine Dynamic Trust Badge (Real data only) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  fontSize: '12px',
                  color: 'var(--text)',
                  fontWeight: 600,
                }}
              >
                <Users size={14} color="#FF6B2C" />
                <span>{studentCount > 0 ? `${studentCount} Registered Student${studentCount > 1 ? 's' : ''}` : 'Open for Students'}</span>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                }}
              >
                <CheckCircle2 size={14} color="#10B981" />
                <span>Free for Students · Powered by Google Gemini AI</span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive Product Mockup */}
          <div className="hero-mockup-wrapper" style={{ flex: 1, display: 'flex', justifyContent: 'center', width: '100%', maxWidth: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            <ProductMockup />
          </div>
        </section>

        {/* ── BENEFITS SECTION ── */}
        <section style={{ marginBottom: '96px' }}>
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 48px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FF6B2C',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Engineered For Clear Learning
            </span>
            <h2
              style={{
                fontSize: 'clamp(24px, 4vw, 36px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text)',
                marginBottom: '12px',
              }}
            >
              Why Use StudyBuddy
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Organize lecture material, prepare effectively for revisions, and practice active recall before exams.
            </p>
          </div>

          {/* Grid of Benefits */}
          <div className="benefits-grid">
            {BENEFITS.map(({ icon: Icon, tag, color, title, desc }) => (
              <div
                key={title}
                style={{
                  padding: '24px 22px',
                  borderRadius: '16px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s ease, transform 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={19} color={color} strokeWidth={2} />
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--text-muted)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {tag}
                  </span>
                </div>

                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  {title}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section style={{ marginBottom: '96px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FF6B2C',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Simple 3-Step Process
            </span>
            <h2
              style={{
                fontSize: 'clamp(22px, 3.5vw, 32px)',
                fontWeight: 800,
                color: 'var(--text)',
              }}
            >
              How It Works
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
            }}
          >
            {STEPS.map(({ num, title, desc }) => (
              <div
                key={num}
                style={{
                  padding: '26px 24px',
                  borderRadius: '16px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <span
                  style={{
                    fontSize: '30px',
                    fontWeight: 900,
                    color: '#FF6B2C',
                    opacity: 0.9,
                    letterSpacing: '-0.04em',
                  }}
                >
                  {num}
                </span>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  {title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── TECHNICAL IMPLEMENTATION & ARCHITECTURE (CREDIBILITY) ── */}
        <section style={{ marginBottom: '96px' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FF6B2C',
                display: 'block',
                marginBottom: '8px',
              }}
            >
              Architecture & Stack
            </span>
            <h2
              style={{
                fontSize: 'clamp(22px, 3.5vw, 32px)',
                fontWeight: 800,
                color: 'var(--text)',
                marginBottom: '10px',
              }}
            >
              Technical Implementation
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              StudyBuddy AI is built with modern web standards and privacy-first in-memory document parsing.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '20px',
            }}
          >
            {/* Card 1: Frontend */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FF6B2C' }}>
                <LayoutDashboard size={18} />
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  Frontend Architecture
                </h4>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                Next.js App Router and React 19 with custom design tokens, responsive layout helpers, and live UI transitions.
              </p>
            </div>

            {/* Card 2: AI Core */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6366F1' }}>
                <BrainCircuit size={18} />
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  AI Core Integration
                </h4>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                Google Gemini API via the official <code style={{ fontSize: '11px', padding: '1px 5px', borderRadius: '4px', backgroundColor: 'var(--surface-2)' }}>@google/generative-ai</code> SDK with JSON schema guarantees.
              </p>
            </div>

            {/* Card 3: Backend & Auth */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981' }}>
                <Zap size={18} />
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  Backend & API
                </h4>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                Next.js Serverless API routes handling multipart uploads and session authentication with Firebase Auth.
              </p>
            </div>

            {/* Card 4: Document Parsing */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transition: 'border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#3B82F6' }}>
                <FileText size={18} />
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  Document Extraction
                </h4>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                In-memory stream extraction with <code style={{ fontSize: '11px', padding: '1px 5px', borderRadius: '4px', backgroundColor: 'var(--surface-2)' }}>pdf-parse</code> and <code style={{ fontSize: '11px', padding: '1px 5px', borderRadius: '4px', backgroundColor: 'var(--surface-2)' }}>mammoth</code> ensuring zero permanent disk writes.
              </p>
            </div>
          </div>
        </section>

        {/* ── BOTTOM CTA BANNER ── */}
        <section
          style={{
            borderRadius: '20px',
            border: '1px solid var(--border)',
            background: 'linear-gradient(135deg, rgba(255, 107, 44, 0.14) 0%, var(--surface) 100%)',
            padding: '52px 32px',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <h3 style={{ fontSize: 'clamp(22px, 3.5vw, 32px)', fontWeight: 800, color: 'var(--text)', marginBottom: '12px' }}>
            Ready for Your Next Study Session?
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 26px' }}>
            Upload lecture notes, generate summaries, and test your knowledge with AI.
          </p>
          <button
            onClick={handleStartLearning}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 32px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              color: '#FFFFFF',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(255, 107, 44, 0.4)',
            }}
          >
            {user ? 'Go to Student Dashboard' : 'Get Started Free'}
            <ArrowRight size={16} strokeWidth={2.4} />
          </button>
        </section>
      </div>

      {/* Bottom Ambient Glow */}
      <div className="ambient-glow-bottom" />
    </div>
  );
}
