/**
 * app/progress/page.js
 * Feature 6 — Student Progress Dashboard
 * Clean, student-focused study progress tracking based ONLY on real persisted data.
 * Zero Gemini calls, zero fake analytics, zero gamification.
 */

'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  TrendingUp,
  BookOpen,
  CheckCircle2,
  Target,
  Layers,
  Clock,
  ArrowRight,
  GraduationCap,
  Sparkles,
  RotateCcw,
  AlertTriangle,
  FileText,
  Calendar,
  ChevronRight,
  BarChart3,
  Lock
} from 'lucide-react';
import { calculateProgressData } from '@/lib/progress';
import { useAuth } from '@/components/AuthContext';
import { getUserHistory, setActiveSessionId } from '@/lib/userStorage';

export default function ProgressPage() {
  const router = useRouter();
  const { user, mounted, openAuth } = useAuth();
  const [sessions, setSessions] = useState([]);

  // Load sessions from user-scoped storage & active sessionStorage
  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      setSessions([]);
      return;
    }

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
              // Update with active state
              combined[idx] = { ...combined[idx], ...active };
            } else {
              combined.unshift(active);
            }
          }
        } catch (_) {}
      }

      setSessions(combined);
    } catch (_) {
      setSessions([]);
    }
  }, [user, mounted]);

  const progress = useMemo(() => calculateProgressData(sessions), [sessions]);

  // Navigate to session and open specific tab
  const handleOpenSessionTab = (session, tabId = 'summary', submode = null) => {
    if (!session) return;
    try {
      if (session.id) {
        setActiveSessionId(user, session.id);
      }
      const payload = { ...session };
      if (submode) {
        payload.lastQuizSubmode = submode;
      }
      sessionStorage.setItem('studyResult', JSON.stringify(payload));
      if (tabId) {
        sessionStorage.setItem('studybuddy_target_tab', tabId);
      }
      router.push('/study');
    } catch (_) {
      router.push('/study');
    }
  };

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    try {
      const now = Date.now();
      const diffMs = now - new Date(timestamp).getTime();
      const diffMins = Math.floor(diffMs / (60 * 1000));
      const diffHours = Math.floor(diffMs / (3600 * 1000));
      const diffDays = Math.floor(diffMs / (86400 * 1000));

      if (diffMins < 2) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;

      return new Date(timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch (_) {
      return 'Recently';
    }
  };

  // 1. Auth Loading State (Prevents data flashing before auth resolves)
  if (!mounted) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '10px' }}>
        <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Checking authentication...</span>
      </div>
    );
  }

  // 2. Unauthenticated State (Requires Sign-In)
  if (!user) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '72px 20px' }}>
        <div
          style={{
            width: '54px',
            height: '54px',
            margin: '0 auto 18px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(255, 107, 44, 0.35)',
          }}
        >
          <Lock size={24} color="#FFFFFF" />
        </div>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
          Progress Dashboard Access
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 22px', lineHeight: 1.6 }}>
          Please sign in to view your personalized study progress, accuracy, topic analytics, and recent exam performance.
        </p>
        <button
          onClick={openAuth}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '11px 24px',
            borderRadius: '9px',
            border: 'none',
            backgroundColor: 'var(--accent)',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 10px rgba(255, 107, 44, 0.3)',
          }}
        >
          Sign In
          <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="page-container page-transition" style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* ── Page Header ── */}
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div>
          <h1
            style={{
              fontSize: 'clamp(20px, 4vw, 24px)',
              fontWeight: 800,
              color: 'var(--text)',
              letterSpacing: '-0.03em',
              margin: '0 0 4px',
            }}
          >
            Progress
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-subtle)', margin: '0 0 4px' }}>
            {user.email}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            See your study activity, performance, and areas that need more attention.
          </p>
        </div>
      </div>

      {/* ── Empty State ── */}
      {progress.isEmpty ? (
        <div
          style={{
            textAlign: 'center',
            padding: '64px 20px',
            borderRadius: '16px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            maxWidth: '560px',
            margin: '40px auto',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 107, 44, 0.1)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <TrendingUp size={26} color="var(--accent)" strokeWidth={2.2} />
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: '0 0 8px' }}>
            No study progress yet
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6, margin: '0 0 24px' }}>
            Upload your first study material and StudyBuddy will track your quiz, exam, and revision progress here.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 22px',
              borderRadius: '9px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(255, 107, 44, 0.3)',
            }}
          >
            Start Studying
            <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* ── Partial State Guidance Banner (if sessions exist but no activity yet) ── */}
          {progress.hasSessionsOnly && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '14px',
                padding: '14px 18px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 107, 44, 0.08)',
                border: '1px solid rgba(255, 107, 44, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sparkles size={18} color="var(--accent)" />
                <p style={{ fontSize: '13px', color: 'var(--text)', margin: 0, fontWeight: 500 }}>
                  You have {progress.totalSessions} study session{progress.totalSessions > 1 ? 's' : ''}. Complete a quiz or review flashcards to start building your progress.
                </p>
              </div>
              <button
                onClick={() => handleOpenSessionTab(sessions[0], 'quiz')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: 'var(--accent)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Practice Quiz
              </button>
            </div>
          )}

          {/* ── 1. Top Overview Cards ── */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '14px',
            }}
          >
            {/* Card 1: Study Sessions */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Study Sessions</span>
                <BookOpen size={16} color="var(--text-subtle)" />
              </div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                {progress.totalSessions}
              </p>
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>Saved documents</span>
            </div>

            {/* Card 2: Questions Answered */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Questions Answered</span>
                <CheckCircle2 size={16} color="var(--text-subtle)" />
              </div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                {progress.totalQuestionsAnswered}
              </p>
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                {progress.totalQuestionsAnswered > 0
                  ? `${progress.practiceAnsweredCount} practice · ${progress.examAnsweredCount} exam`
                  : 'Practice + exam questions'}
              </span>
            </div>

            {/* Card 3: Overall Accuracy */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Quiz / Exam Accuracy</span>
                <Target size={16} color="var(--text-subtle)" />
              </div>
              <p
                style={{
                  fontSize: '28px',
                  fontWeight: 800,
                  color: progress.overallAccuracy !== null ? 'var(--accent)' : 'var(--text-subtle)',
                  margin: 0,
                }}
              >
                {progress.overallAccuracy !== null ? `${progress.overallAccuracy}%` : '—'}
              </p>
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                {progress.overallAccuracy !== null
                  ? `${progress.practiceCorrectCount + progress.examCorrectCount} of ${progress.totalQuestionsAnswered} correct`
                  : 'Answer questions to view'}
              </span>
            </div>

            {/* Card 4: Flashcards Reviewed */}
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Flashcards Reviewed</span>
                <Layers size={16} color="var(--text-subtle)" />
              </div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                {progress.totalFlashcardsReviewed}
              </p>
              <span style={{ fontSize: '11px', color: progress.dueFlashcardsCount > 0 ? 'var(--accent)' : 'var(--text-subtle)' }}>
                {progress.dueFlashcardsCount > 0
                  ? `${progress.dueFlashcardsCount} card${progress.dueFlashcardsCount > 1 ? 's' : ''} due for review`
                  : 'Spaced repetition reviews'}
              </span>
            </div>
          </div>

          {/* ── 2. Accuracy Breakdown (if activity exists) ── */}
          {(progress.practiceAccuracy !== null || progress.examAccuracy !== null) && (
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: '0 0 16px', letterSpacing: '-0.01em' }}>
                Accuracy Breakdown
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {/* Practice Accuracy Bar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>Practice Mode</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: progress.practiceAccuracy !== null ? 'var(--text)' : 'var(--text-subtle)' }}>
                      {progress.practiceAccuracy !== null ? `${progress.practiceAccuracy}%` : 'No attempts'}
                    </span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '4px', backgroundColor: 'var(--surface-2)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${progress.practiceAccuracy || 0}%`,
                        backgroundColor: '#3B82F6',
                        borderRadius: '4px',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                    {progress.practiceAnsweredCount > 0
                      ? `${progress.practiceCorrectCount} correct of ${progress.practiceAnsweredCount} answered`
                      : 'Complete quiz practice questions'}
                  </span>
                </div>

                {/* Exam Accuracy Bar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>Exam Mode</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: progress.examAccuracy !== null ? 'var(--accent)' : 'var(--text-subtle)' }}>
                      {progress.examAccuracy !== null ? `${progress.examAccuracy}%` : 'No exams'}
                    </span>
                  </div>
                  <div style={{ height: '6px', borderRadius: '4px', backgroundColor: 'var(--surface-2)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${progress.examAccuracy || 0}%`,
                        backgroundColor: 'var(--accent)',
                        borderRadius: '4px',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                    {progress.examAnsweredCount > 0
                      ? `${progress.examCorrectCount} correct of ${progress.examAnsweredCount} answered`
                      : 'Take an exam to test yourself'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── 3. What To Do Next / Continue Studying ── */}
          {progress.nextActions.length > 0 && (
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text)', margin: '0 0 12px' }}>
                Continue Studying
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                {progress.nextActions.map((action) => (
                  <div
                    key={action.id}
                    style={{
                      padding: '16px 18px',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '14px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {action.title}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
                        {action.description}
                      </p>
                    </div>
                    <button
                      onClick={() => handleOpenSessionTab(action.session, action.targetTab)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: action.type === 'flashcards' ? 'var(--accent)' : 'var(--surface-2)',
                        color: action.type === 'flashcards' ? '#FFFFFF' : 'var(--text)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        border: action.type === 'flashcards' ? 'none' : '1px solid var(--border)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {action.buttonLabel}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 4. Focus Areas Summary: Needs Attention & Strong Topics ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {/* Needs Attention */}
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={15} color="#EF4444" />
                  <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                    Needs Attention
                  </h2>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                  {progress.priorityFocusAreas.length} topic{progress.priorityFocusAreas.length !== 1 ? 's' : ''}
                </span>
              </div>

              {progress.priorityFocusAreas.length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '10px 0' }}>
                  No weak topics identified yet. Complete quizzes or flashcards to uncover areas to focus on.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {progress.priorityFocusAreas.map((topic) => {
                    const isReview = topic.status === 'needs_review';
                    return (
                      <div
                        key={topic.key}
                        onClick={() => handleOpenSessionTab(topic.session, 'focus')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: 'var(--surface-2)',
                          border: '1px solid var(--border)',
                          cursor: 'pointer',
                          transition: 'border-color 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {topic.label}
                          </p>
                          <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                            {topic.evidence}
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '10px',
                            backgroundColor: isReview ? 'rgba(239, 68, 68, 0.12)' : 'rgba(234, 179, 8, 0.12)',
                            color: isReview ? '#EF4444' : '#EAB308',
                            border: `1px solid ${isReview ? 'rgba(239,68,68,0.25)' : 'rgba(234,179,8,0.25)'}`,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isReview ? 'Needs Review' : 'Developing'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Strong Topics */}
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={15} color="var(--success)" />
                  <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                    Strong Topics
                  </h2>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                  {progress.strongTopics.length} topic{progress.strongTopics.length !== 1 ? 's' : ''}
                </span>
              </div>

              {progress.strongTopics.length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '10px 0' }}>
                  Topics reach Strong status after at least 3 successful reviews or correct quiz answers without mistakes.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {progress.strongTopics.map((topic) => (
                    <div
                      key={topic.key}
                      onClick={() => handleOpenSessionTab(topic.session, 'focus')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(16, 185, 129, 0.04)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        cursor: 'pointer',
                        transition: 'border-color 0.15s ease',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {topic.label}
                        </p>
                        <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                          {topic.evidence}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '10px',
                          backgroundColor: 'rgba(16, 185, 129, 0.12)',
                          color: 'var(--success)',
                          border: '1px solid rgba(16, 185, 129, 0.25)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Strong
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── 5. Recent Exams (if any completed) ── */}
          {progress.recentExams.length > 0 && (
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <GraduationCap size={16} color="var(--accent)" />
                  <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                    Recent Exams
                  </h2>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                  {progress.recentExams.length} completed attempt{progress.recentExams.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {progress.recentExams.slice(0, 4).map((exam, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', margin: '0 0 2px' }}>
                        {exam.filename}
                      </p>
                      <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                        {formatRelativeTime(exam.timestamp)} · {exam.answered}/{exam.total} answered
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                          {exam.score} <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 500 }}>/ {exam.total}</span>
                        </p>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: exam.percentage >= 70 ? 'var(--success)' : 'var(--accent)' }}>
                          {exam.percentage}%
                        </span>
                      </div>

                      <button
                        onClick={() => handleOpenSessionTab(exam.session, 'quiz', 'exam')}
                        style={{
                          padding: '7px 13px',
                          borderRadius: '7px',
                          border: '1px solid var(--border)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text)',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        View Result
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 6. Activity Over Time (Last 7 Days) & Recent Activity ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {/* 7-Day Activity Chart */}
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <BarChart3 size={15} color="var(--text-subtle)" />
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  Last 7 Days Activity
                </h2>
              </div>

              {/* CSS Bar Chart */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '8px',
                  height: '110px',
                  paddingTop: '16px',
                  paddingBottom: '4px',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                {(() => {
                  const maxCount = Math.max(...progress.dailyActivity.map((d) => d.count), 1);
                  return progress.dailyActivity.map((d) => {
                    const heightPct = Math.max(Math.round((d.count / maxCount) * 100), d.count > 0 ? 15 : 4);
                    return (
                      <div
                        key={d.date}
                        style={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '6px',
                          height: '100%',
                          justifyContent: 'flex-end',
                        }}
                      >
                        <span style={{ fontSize: '10px', fontWeight: 700, color: d.count > 0 ? 'var(--text)' : 'transparent' }}>
                          {d.count}
                        </span>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: '24px',
                            height: `${heightPct}%`,
                            borderRadius: '4px 4px 0 0',
                            backgroundColor: d.count > 0 ? 'var(--accent)' : 'var(--surface-2)',
                            transition: 'height 0.3s ease',
                          }}
                        />
                        <span style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>
                          {d.label}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)', marginTop: '8px' }}>
                Total study interactions per day
              </span>
            </div>

            {/* Recent Activity Feed */}
            <div
              style={{
                padding: '20px',
                borderRadius: '14px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Clock size={15} color="var(--text-subtle)" />
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                  Recent Activity
                </h2>
              </div>

              {progress.recentActivity.length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '10px 0' }}>
                  No recent activity recorded yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {progress.recentActivity.map((evt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '10px',
                        paddingBottom: idx !== progress.recentActivity.length - 1 ? '10px' : 0,
                        borderBottom: idx !== progress.recentActivity.length - 1 ? '1px solid var(--border)' : 'none',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', margin: '0 0 2px' }}>
                          {evt.title}
                        </p>
                        <span style={{ fontSize: '11px', color: 'var(--text-subtle)', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
                          {evt.subject}
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(evt.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── 7. Your Study Sessions List ── */}
          <div
            style={{
              padding: '20px',
              borderRadius: '14px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                Your Study Sessions
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                {progress.sessionSummaries.length} document{progress.sessionSummaries.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {progress.sessionSummaries.map((summary) => (
                <div
                  key={summary.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {summary.filename}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {summary.questionsAnswered > 0 && (
                        <span>Accuracy: <strong style={{ color: 'var(--text)' }}>{summary.accuracy}%</strong></span>
                      )}
                      {summary.flashcardsReviewed > 0 && (
                        <span>Flashcards: <strong style={{ color: 'var(--text)' }}>{summary.flashcardsReviewed} reviewed</strong></span>
                      )}
                      {summary.hasCompletedExam && (
                        <span>Exam: <strong style={{ color: 'var(--accent)' }}>{summary.examScore} ({summary.examPercentage}%)</strong></span>
                      )}
                      {summary.questionsAnswered === 0 && summary.flashcardsReviewed === 0 && (
                        <span>Created {formatRelativeTime(summary.date)}</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenSessionTab(summary.session, 'summary')}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    Open Session
                    <ChevronRight size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
