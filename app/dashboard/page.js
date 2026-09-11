/**
 * app/dashboard/page.js
 * Professional Student Workspace / Dashboard.
 * Dedicated upload area, quick statistics, and recent notes drawer.
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import FileUpload from '@/components/FileUpload';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import {
  FileText,
  BrainCircuit,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  BookOpen,
  Plus,
  History,
  CheckCircle2,
  Lock,
  RotateCcw
} from 'lucide-react';
import Link from 'next/link';

import { getUserHistory, saveUserHistory, getActiveSessionId, setActiveSessionId } from '@/lib/userStorage';

export default function DashboardPage() {
  const router = useRouter();
  const { user, openAuth, mounted } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [showUploadNew, setShowUploadNew] = useState(false);

  // Hydrate user-scoped history
  useEffect(() => {
    if (!mounted) return;
    if (user) {
      try {
        const historySessions = getUserHistory(user);
        const activeStored = sessionStorage.getItem('studyResult');
        let combined = Array.isArray(historySessions) ? [...historySessions] : [];

        if (activeStored) {
          try {
            const active = JSON.parse(activeStored);
            if (active && (active.id || active.filename)) {
              const idx = combined.findIndex(
                (s) => s.id === active.id || (active.filename && s.filename === active.filename)
              );
              if (idx !== -1) {
                combined[idx] = { ...combined[idx], ...active };
              } else {
                combined.unshift(active);
              }
            }
          } catch (_) {}
        }

        setHistory(combined);
      } catch (_) {
        setHistory([]);
      }
    } else {
      setHistory([]);
    }
  }, [user, mounted]);

  // Resolve current active/latest study session for authenticated user
  const activeSession = useMemo(() => {
    if (!Array.isArray(history) || history.length === 0) return null;
    const activeId = getActiveSessionId(user);
    if (activeId) {
      const found = history.find((s) => s.id === activeId || (s.filename && s.filename === activeId));
      if (found) return found;
    }
    return history[0] || null;
  }, [history, user]);

  const handleUploadStart = (filename) => {
    setError('');
    setUploadingFileName(filename || 'Study Document');
    setIsLoading(true);
  };

  const handleUploadComplete = (data) => {
    setError('');
    setIsLoading(false);

    const newEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      filename: data.filename,
      fileType: data.fileType,
      documentText: data.documentText,
      pages: data.pages,
      summary: data.summary,
      keyPoints: data.keyPoints,
      flashcards: data.flashcards || [],
      quiz: data.quiz || [],
      quizAttempts: [],
      chatHistory: [],
    };

    // Store newEntry in sessionStorage and set as active session ID
    try {
      setActiveSessionId(user, newEntry.id);
      sessionStorage.setItem('studyResult', JSON.stringify(newEntry));
      const stored = getUserHistory(user);
      const updated = [newEntry, ...stored.filter((s) => s.id !== newEntry.id)].slice(0, 50);
      saveUserHistory(user, updated);
      setHistory(updated);
    } catch (_) {
      sessionStorage.setItem('studyResult', JSON.stringify(data));
    }

    router.push('/study');
  };

  const handleError = (msg) => {
    setIsLoading(false);
    setError(msg);
  };

  const handleOpenActiveSession = () => {
    if (!activeSession) return;
    try {
      setActiveSessionId(user, activeSession.id);
      sessionStorage.setItem('studyResult', JSON.stringify(activeSession));
      router.push('/study');
    } catch (_) {
      router.push('/study');
    }
  };

  const openPastSession = (item) => {
    try {
      setActiveSessionId(user, item.id);
      sessionStorage.setItem('studyResult', JSON.stringify(item));
      router.push('/study');
    } catch (_) {
      router.push('/study');
    }
  };

  // 1. Auth Loading State (Prevents false unauthenticated flash)
  if (!mounted) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '10px' }}>
        <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading workspace...</span>
      </div>
    );
  }

  // 2. Unauthenticated State (Requires Sign-In)
  if (!user) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 20px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(255, 107, 44, 0.35)',
          }}
        >
          <Lock size={26} color="#FFFFFF" />
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
          Student Dashboard Access
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 24px' }}>
          Please sign in to access your personal AI study workspace, upload notes, and track your active recall quizzes.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={openAuth}
            style={{
              padding: '12px 28px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(255, 107, 44, 0.4)',
            }}
          >
            Sign In / Create Account
          </button>

          <Link
            href="/"
            style={{
              padding: '12px 22px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '14px',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            ← Back to Landing Page
          </Link>
        </div>
      </div>
    );
  }

  const totalQuizzes = history.reduce((acc, curr) => acc + (curr.quiz?.length || 0), 0);
  const totalPoints = history.reduce((acc, curr) => acc + (curr.keyPoints?.length || 0), 0);

  const greetingTitle = user?.name
    ? `Welcome back, ${user.name.split(' ')[0]}`
    : user
    ? `Welcome back, Student`
    : 'Your Study Workspace';

  return (
    <div className="landing-container page-transition" style={{ maxWidth: '960px', padding: '36px 20px 80px' }}>
      {/* ── Welcome Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          marginBottom: '28px',
          flexWrap: 'wrap',
        }}
        className="animate-fade-in-up"
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Study Workspace
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 28px)', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', margin: 0 }}>
            {greetingTitle}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Upload lecture notes, textbooks or study material to generate instant summaries and active recall quizzes.
          </p>
        </div>

        <Link
          href="/history"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text)',
            fontSize: '13px',
            fontWeight: 500,
            textDecoration: 'none',
            transition: 'border-color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        >
          <History size={14} color="var(--accent)" />
          View History ({history.length})
        </Link>
      </div>

      {/* ── Compact Statistics Grid ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '28px',
        }}
        className="animate-fade-in-up"
      >
        {[
          { icon: BookOpen, label: 'Processed Documents', value: history.length, color: 'var(--accent)' },
          { icon: BrainCircuit, label: 'Quiz Questions', value: totalQuizzes, color: '#6366F1' },
          { icon: Sparkles, label: 'Key Concepts', value: totalPoints, color: '#10B981' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div
            key={label}
            style={{
              padding: '16px 18px',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={16} color={color} strokeWidth={2} />
            </div>
            <div>
              <p style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: 0, lineHeight: 1.2 }}>
                {value}
              </p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Active Study Session Continuation / Main Upload Card ── */}
      {activeSession && !showUploadNew ? (
        <div
          className="upload-card animate-fade-in-up"
          style={{
            padding: '28px 28px',
            marginBottom: '36px',
            background: 'linear-gradient(135deg, rgba(255, 107, 44, 0.08) 0%, rgba(255, 107, 44, 0.02) 40%, var(--surface) 100%)',
            border: '1px solid rgba(255, 107, 44, 0.35)',
            boxShadow: '0 8px 30px -10px rgba(255, 107, 44, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(255, 107, 44, 0.35)',
                }}
              >
                <BookOpen size={18} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Current Active Session
                </span>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: '2px 0 0', letterSpacing: '-0.01em' }}>
                  Continue Studying
                </h2>
              </div>
            </div>

            <button
              onClick={() => setShowUploadNew(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'border-color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              <Plus size={13} color="var(--accent)" strokeWidth={2.5} />
              Upload New File
            </button>
          </div>

          <div
            style={{
              padding: '18px 20px',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--surface-2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: '1px solid var(--border)',
                }}
              >
                <FileText size={20} color="var(--accent)" />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeSession.filename || 'Study Document'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                    {activeSession.keyPoints?.length || 0} Key Concepts
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>•</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                    {activeSession.quiz?.length || 0} Quiz Questions
                  </span>
                  {Array.isArray(activeSession.flashcards) && activeSession.flashcards.length > 0 && (
                    <>
                      <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>•</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                        {activeSession.flashcards.length} Flashcards
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleOpenActiveSession}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 24px',
                borderRadius: '9px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
                boxShadow: '0 4px 16px rgba(255, 107, 44, 0.4)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 44, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 107, 44, 0.4)';
              }}
            >
              <BookOpen size={15} />
              Open Study Session
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="upload-card animate-fade-in-up"
          style={{
            padding: '32px 28px',
            marginBottom: '36px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
              </div>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                  New Study Session
                </h2>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                  Upload your PDF, DOCX, or TXT notes (Max 10 MB)
                </p>
              </div>
            </div>

            {activeSession && (
              <button
                onClick={() => setShowUploadNew(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px 8px',
                }}
              >
                ← Back to Active Session
              </button>
            )}
          </div>

          {isLoading ? (
            <LoadingSkeleton fileName={uploadingFileName} />
          ) : (
            <FileUpload
              onUploadStart={handleUploadStart}
              onUploadComplete={handleUploadComplete}
              onError={handleError}
              isLoading={isLoading}
            />
          )}

          {/* Error notification */}
          {error && (
            <div
              style={{
                marginTop: '16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '12px 16px',
                borderRadius: '10px',
                border: '1px solid rgba(239,68,68,0.3)',
                backgroundColor: 'rgba(239,68,68,0.08)',
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--danger)', margin: 0 }}>
                  Processing Error
                </p>
                <p style={{ fontSize: '12px', color: '#FCA5A5', margin: '2px 0 0' }}>{error}</p>
              </div>
              <button
                onClick={() => setError('')}
                style={{ background: 'none', border: 'none', color: '#FCA5A5', fontSize: '16px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Recent Study Sessions (Quick History Drawer) ── */}
      {history.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
              Recent Documents
            </h3>
            <Link href="/history" style={{ fontSize: '12px', color: '#FF6B2C', fontWeight: 600, textDecoration: 'none' }}>
              See all ({history.length}) →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => openPastSession(item)}
                style={{
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--surface-2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FileText size={16} color="var(--text-muted)" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.filename || 'Untitled document'}
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: '2px 0 0' }}>
                      {item.keyPoints?.length || 0} key points • {item.quiz?.length || 0} quiz questions
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FF6B2C', fontSize: '12px', fontWeight: 600 }}>
                  <span>Open</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
