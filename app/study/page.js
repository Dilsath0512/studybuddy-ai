/**
 * app/study/page.js — Results page. Fully responsive.
 */

'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  ListChecks,
  BrainCircuit,
  MessageSquare,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Plus,
  Target,
  Layers
} from 'lucide-react';
import SummaryCard    from '@/components/SummaryCard';
import KeyPointsList  from '@/components/KeyPointsList';
import FlashcardsTab  from '@/components/FlashcardsTab';
import QuizCard       from '@/components/QuizCard';
import FocusAreasTab  from '@/components/FocusAreasTab';
import AskAITab       from '@/components/AskAITab';
import DownloadButton from '@/components/DownloadButton';
import { useAuth } from '@/components/AuthContext';
import { getUserHistory, saveUserHistory, setActiveSessionId } from '@/lib/userStorage';

const TABS = [
  { id: 'summary',    label: 'Summary',      Icon: FileText     },
  { id: 'keypoints',  label: 'Key Concepts', Icon: ListChecks   },
  { id: 'flashcards', label: 'Flashcards',   Icon: Layers       },
  { id: 'quiz',       label: 'Quiz',         Icon: BrainCircuit },
  { id: 'focus',      label: 'Focus Areas',  Icon: Target       },
];

export default function StudyPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [result, setResult]             = useState(null);
  const [activeTab, setActiveTab]       = useState('summary');
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);
  const aiTutorSectionRef = useRef(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('studyResult');
    if (!stored) { router.replace('/'); return; }
    try {
      const parsed = JSON.parse(stored);
      setResult(parsed);
      if (parsed && parsed.id) {
        setActiveSessionId(user, parsed.id);
      }
      const targetTab = sessionStorage.getItem('studybuddy_target_tab');
      if (targetTab && ['summary', 'keypoints', 'flashcards', 'quiz', 'focus'].includes(targetTab)) {
        setActiveTab(targetTab);
        sessionStorage.removeItem('studybuddy_target_tab');
      }
    }
    catch { router.replace('/'); }
  }, [router, user]);

  const handleUpdateFlashcards = (updatedCards) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, flashcards: updatedCards };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].flashcards = updatedCards;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleRecordQuizAttempt = (attempt) => {
    setResult((prev) => {
      if (!prev) return prev;
      const existingAttempts = Array.isArray(prev.quizAttempts) ? [...prev.quizAttempts] : [];
      // Replace attempt for this question index or push new attempt
      const existingIdx = existingAttempts.findIndex((a) => a.questionIndex === attempt.questionIndex);
      if (existingIdx !== -1) {
        existingAttempts[existingIdx] = attempt;
      } else {
        existingAttempts.push(attempt);
      }

      const updated = { ...prev, quizAttempts: existingAttempts };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].quizAttempts = existingAttempts;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleUpdateQuizSubmode = (mode) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, lastQuizSubmode: mode };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].lastQuizSubmode = mode;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleSaveCompletedExam = (completedExamData) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, latestCompletedExam: completedExamData };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].latestCompletedExam = completedExamData;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleUpdatePracticeQuestionIndex = (idx) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, practiceQuestionIndex: idx };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  };

  const handleUpdatePracticeQuestionIds = (ids) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, practiceQuestionIds: ids };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].practiceQuestionIds = ids;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleUpdateQuestionBank = (newBank, quizExpanded = true) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, quiz: newBank, quizExpanded };
      try {
        sessionStorage.setItem('studyResult', JSON.stringify(updated));
        const storedHistory = getUserHistory(user);
        const targetIndex = storedHistory.findIndex(
          (item) => item.id === updated.id || (updated.filename && item.filename === updated.filename)
        );
        if (targetIndex !== -1) {
          storedHistory[targetIndex].quiz = newBank;
          storedHistory[targetIndex].quizExpanded = quizExpanded;
          saveUserHistory(user, storedHistory);
        } else {
          storedHistory.unshift(updated);
          saveUserHistory(user, storedHistory.slice(0, 50));
        }
      } catch (_) {}
      return updated;
    });
  };

  const handleOpenAITutor = () => {
    setIsAITutorOpen(true);
    setTimeout(() => {
      if (aiTutorSectionRef.current) {
        const topOffset = 24;
        const elementTop = aiTutorSectionRef.current.getBoundingClientRect().top;
        const targetScrollY = elementTop + window.pageYOffset - topOffset;
        window.scrollTo({
          top: targetScrollY,
          behavior: 'smooth',
        });
      }
    }, 60);
  };

  if (!result) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '12px' }}>
        <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    /* .page-container handles mobile/desktop padding */
    <div className="page-container page-transition">

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px',
            }}
          >
            <ArrowLeft size={13} strokeWidth={2} />
            Back to Workspace
          </button>
          <h1 style={{ fontSize: 'clamp(17px, 4vw, 20px)', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '3px' }}>
            Study session
          </h1>
          {result.filename && (
            <p style={{ fontSize: '12px', color: 'var(--text-subtle)', wordBreak: 'break-all' }}>{result.filename}</p>
          )}
        </div>
        <DownloadButton filename={result.filename} summary={result.summary} keyPoints={result.keyPoints} />
      </div>

      {/* ── Tab bar — 3 Core Results Tabs ── */}
      <div className="tab-bar">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 14px', whiteSpace: 'nowrap',
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: active ? 600 : 400,
                color: active ? 'var(--text)' : 'var(--text-muted)',
                borderBottom: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
                marginBottom: '-1px', flexShrink: 0,
                transition: 'color 0.15s',
              }}
            >
              <Icon size={14} strokeWidth={active ? 2 : 1.75} color={active ? 'var(--accent)' : 'var(--text-subtle)'} />
              {label}
            </button>
          );
        })}
      </div>

      {/* ── Tab content ── */}
      <div className="result-card">
        {activeTab === 'summary'    && <SummaryCard   summary={result.summary} filename={result.filename} />}
        {activeTab === 'keypoints'  && <KeyPointsList keyPoints={result.keyPoints} />}
        {activeTab === 'flashcards' && (
          <FlashcardsTab
            flashcards={result.flashcards}
            keyPoints={result.keyPoints}
            summary={result.summary}
            onUpdateFlashcards={handleUpdateFlashcards}
          />
        )}
        {activeTab === 'quiz'       && (
          <QuizCard
            quiz={result.quiz}
            sessionData={result}
            quizAttempts={result.quizAttempts}
            summary={result.summary}
            lastQuizSubmode={result.lastQuizSubmode}
            latestCompletedExam={result.latestCompletedExam}
            practiceQuestionIndex={result.practiceQuestionIndex}
            practiceQuestionIds={result.practiceQuestionIds}
            onUpdateQuizSubmode={handleUpdateQuizSubmode}
            onSaveCompletedExam={handleSaveCompletedExam}
            onUpdatePracticeQuestionIndex={handleUpdatePracticeQuestionIndex}
            onUpdatePracticeQuestionIds={handleUpdatePracticeQuestionIds}
            onUpdateQuestionBank={handleUpdateQuestionBank}
            onRecordQuizAttempt={handleRecordQuizAttempt}
            onNavigateTab={(tabId) => setActiveTab(tabId)}
          />
        )}
        {activeTab === 'focus'      && (
          <FocusAreasTab
            sessionData={result}
            onNavigateTab={(tabId) => setActiveTab(tabId)}
            onUpdateFlashcards={handleUpdateFlashcards}
            onRecordQuizAttempt={handleRecordQuizAttempt}
          />
        )}
      </div>

      {/* ── Dedicated Separate AI Tutor Section ── */}
      <div
        ref={aiTutorSectionRef}
        style={{
          marginTop: '28px',
          borderRadius: '14px',
          border: isAITutorOpen ? '1px solid var(--border)' : '1px solid rgba(255, 107, 44, 0.35)',
          background: isAITutorOpen
            ? 'var(--surface)'
            : 'linear-gradient(135deg, rgba(255, 107, 44, 0.08) 0%, rgba(255, 107, 44, 0.02) 40%, var(--surface) 100%)',
          padding: isAITutorOpen ? '20px 22px' : '22px 24px',
          boxShadow: isAITutorOpen ? 'none' : '0 4px 20px -5px rgba(255, 107, 44, 0.18)',
          transition: 'all 0.25s ease',
        }}
      >
        {!isAITutorOpen ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Top row: Heading & Primary Action */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '6px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 107, 44, 0.15)',
                      border: '1px solid rgba(255, 107, 44, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <MessageSquare size={16} color="var(--accent)" strokeWidth={2.3} />
                  </div>
                  <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                    Ask Questions About Your Notes
                  </h2>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255, 107, 44, 0.18)',
                      color: 'var(--accent)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    AI Tutor
                  </span>
                </div>
                <p className="tutor-padded-content" style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0, paddingLeft: '41px' }}>
                  Stuck on something? Ask StudyBuddy to explain topics, simplify difficult concepts, or find answers from this document.
                </p>
              </div>

              <button
                onClick={handleOpenAITutor}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 22px',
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
                <MessageSquare size={15} />
                Ask a Question
              </button>
            </div>

            {/* Middle row: 3 Subtle Visual Example Prompts */}
            <div className="tutor-padded-content" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', paddingLeft: '41px' }}>
              {[
                'Explain this topic simply',
                'What are the key points?',
                'Help me understand this concept',
              ].map((example) => (
                <span
                  key={example}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: 'var(--text-subtle)',
                  }}
                >
                  {example}
                </span>
              ))}
            </div>

            {/* Bottom trust / helper line */}
            <p className="tutor-padded-content" style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0, paddingLeft: '41px' }}>
              Answers are based on your uploaded study material.
            </p>
          </div>
        ) : (
          <div>
            {/* Header with Close / Collapse button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '14px',
                marginBottom: '14px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} color="var(--accent)" />
                <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)' }}>
                  StudyBuddy AI Tutor
                </span>
              </div>

              <button
                onClick={() => setIsAITutorOpen(false)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text-muted)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--surface)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--surface-2)')}
              >
                <ChevronUp size={14} />
                Close AI Tutor
              </button>
            </div>

            {/* Existing Ask AI Chat Tab Interface */}
            <AskAITab
              sessionData={result}
              onUpdateSession={(updated) => setResult(updated)}
              autoFocus={true}
            />
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <button
          onClick={() => router.push('/history')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '13px', color: 'var(--text-muted)' }}
        >
          View history
        </button>
        <button
          onClick={() => { sessionStorage.removeItem('studyResult'); router.push('/dashboard'); }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '9px 16px', borderRadius: '8px', cursor: 'pointer',
            border: 'none', backgroundColor: 'var(--accent)', color: '#fff',
            fontSize: '13px', fontWeight: 600,
          }}
        >
          <Plus size={14} strokeWidth={2.5} />
          New upload
        </button>
      </div>
    </div>
  );
}
