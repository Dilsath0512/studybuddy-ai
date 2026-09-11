/**
 * components/ExamMode.js
 * Feature 5 — Exam Mode
 * Realistic exam-style testing environment using existing Quiz questions pool.
 * No immediate feedback, optional countdown timer, review flags, question navigator,
 * deterministic scoring, answer review, and Focus Areas integration on submit.
 */

'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  GraduationCap,
  Clock,
  Shuffle,
  ListOrdered,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Target,
  ArrowRight,
  Check,
  HelpCircle,
  X
} from 'lucide-react';
import { cleanTopicLabel } from '@/lib/focusAreas';
import { selectExamQuestions } from '@/lib/questionBank';

export default function ExamMode({
  quiz = [],
  summary = '',
  completedExam = null,
  practiceQuestionIds = [],
  onSaveCompletedExam,
  onRecordQuizAttempt,
  onNavigateTab,
}) {
  const totalAvailable = quiz?.length || 0;
  const previousExamIdsRef = useRef([]);

  // Session storage keys
  const sessionKey = useMemo(() => {
    const hash = (summary || '').slice(0, 40).replace(/\W/g, '');
    return `studybuddy_active_exam_${hash || 'default'}`;
  }, [summary]);

  const completedKey = useMemo(() => {
    const hash = (summary || '').slice(0, 40).replace(/\W/g, '');
    return `studybuddy_completed_exam_${hash || 'default'}`;
  }, [summary]);

  const initialCompletedData = useMemo(() => {
    if (completedExam && completedExam.status === 'submitted' && Array.isArray(completedExam.examQuestions)) {
      return completedExam;
    }
    try {
      const savedCompleted = sessionStorage.getItem(completedKey);
      if (savedCompleted) {
        const parsed = JSON.parse(savedCompleted);
        if (parsed && parsed.status === 'submitted' && Array.isArray(parsed.examQuestions)) {
          return parsed;
        }
      }
    } catch (_) {}
    return null;
  }, [completedExam, completedKey]);

  // Exam state
  const [examStatus, setExamStatus] = useState(() => {
    if (initialCompletedData) return 'submitted';
    return 'setup';
  }); // 'setup' | 'active' | 'submitted'
  const [questionCountChoice, setQuestionCountChoice] = useState(() => Math.min(10, totalAvailable || 5));
  const [timerMinutes, setTimerMinutes] = useState(0); // 0 = no timer, 10, 20, 30
  const [isShuffled, setIsShuffled] = useState(false);

  // Active attempt data
  const [examQuestions, setExamQuestions] = useState(() => initialCompletedData?.examQuestions || []);
  const [answers, setAnswers] = useState(() => initialCompletedData?.answers || {}); // { [questionId]: selectedOption }
  const [markedForReview, setMarkedForReview] = useState(() => initialCompletedData?.markedForReview || {}); // { [questionId]: boolean }
  const [currentIdx, setCurrentIdx] = useState(0);
  const [examStartedAt, setExamStartedAt] = useState(null);
  const [examDeadline, setExamDeadline] = useState(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(null);
  const [showUnansweredConfirm, setShowUnansweredConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [autoSubmittedDueToTime, setAutoSubmittedDueToTime] = useState(() => !!initialCompletedData?.autoSubmittedDueToTime);
  const [activeReviewTab, setActiveReviewTab] = useState(false); // view question breakdown

  // Restore saved active attempt or completed exam on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.status === 'active' && Array.isArray(parsed.examQuestions) && parsed.examQuestions.length > 0) {
          // Verify deadline
          if (parsed.examDeadline && parsed.examDeadline <= Date.now()) {
            // Expired while away -> restore and mark as auto-submitted
            setExamQuestions(parsed.examQuestions);
            setAnswers(parsed.answers || {});
            setMarkedForReview(parsed.markedForReview || {});
            setExamStatus('submitted');
            setAutoSubmittedDueToTime(true);
            sessionStorage.removeItem(sessionKey);
            const compData = {
              status: 'submitted',
              examQuestions: parsed.examQuestions,
              answers: parsed.answers || {},
              markedForReview: parsed.markedForReview || {},
              autoSubmittedDueToTime: true,
              completedAt: Date.now(),
            };
            sessionStorage.setItem(completedKey, JSON.stringify(compData));
            if (typeof onSaveCompletedExam === 'function') {
              onSaveCompletedExam(compData);
            }
          } else {
            // Resume active exam
            setExamQuestions(parsed.examQuestions);
            setAnswers(parsed.answers || {});
            setMarkedForReview(parsed.markedForReview || {});
            setCurrentIdx(parsed.currentIdx || 0);
            setExamStartedAt(parsed.examStartedAt);
            setExamDeadline(parsed.examDeadline);
            setTimerMinutes(parsed.timerMinutes || 0);
            setExamStatus('active');
          }
          return;
        }
      }

      if (initialCompletedData) {
        setExamQuestions(initialCompletedData.examQuestions || []);
        setAnswers(initialCompletedData.answers || {});
        setMarkedForReview(initialCompletedData.markedForReview || {});
        setAutoSubmittedDueToTime(!!initialCompletedData.autoSubmittedDueToTime);
        setExamStatus('submitted');
      }
    } catch (_) {}
  }, [sessionKey, completedKey, initialCompletedData, onSaveCompletedExam]);

  // Persist in-progress exam attempt for refresh safety
  useEffect(() => {
    if (examStatus === 'active' && examQuestions.length > 0) {
      try {
        sessionStorage.setItem(
          sessionKey,
          JSON.stringify({
            status: 'active',
            examQuestions,
            answers,
            markedForReview,
            currentIdx,
            examStartedAt,
            examDeadline,
            timerMinutes,
          })
        );
      } catch (_) {}
    } else if (examStatus === 'submitted') {
      try {
        sessionStorage.removeItem(sessionKey);
      } catch (_) {}
    }
  }, [examStatus, examQuestions, answers, markedForReview, currentIdx, examStartedAt, examDeadline, timerMinutes, sessionKey]);

  // Available question count options
  const countOptions = useMemo(() => {
    const opts = [];
    if (totalAvailable >= 5) opts.push(5);
    if (totalAvailable >= 10) opts.push(10);
    if (totalAvailable >= 15) opts.push(15);
    if (totalAvailable >= 20) opts.push(20);
    // Always provide All available if not already in list
    if (!opts.includes(totalAvailable) && totalAvailable > 0) {
      opts.push(totalAvailable);
    }
    return opts.sort((a, b) => a - b);
  }, [totalAvailable]);

  // Ensure selected questionCountChoice is valid for current countOptions
  useEffect(() => {
    if (countOptions.length > 0 && !countOptions.includes(questionCountChoice)) {
      setQuestionCountChoice(countOptions[countOptions.length - 1] || 5);
    }
  }, [countOptions, questionCountChoice]);

  // Handle Start Exam
  const handleStartExam = () => {
    if (totalAvailable === 0) return;

    const selectedCount = Math.min(questionCountChoice || totalAvailable, totalAvailable);
    const chosenQuestions = selectExamQuestions(quiz, selectedCount, {
      excludePracticeIds: practiceQuestionIds,
      previousExamIds: previousExamIdsRef.current,
      isShuffled,
    });

    // Record chosen IDs for future retakes
    previousExamIdsRef.current = chosenQuestions.map((q) => q.id);

    const now = Date.now();
    const deadline = timerMinutes > 0 ? now + timerMinutes * 60 * 1000 : null;

    setExamQuestions(chosenQuestions);
    setAnswers({});
    setMarkedForReview({});
    setCurrentIdx(0);
    setExamStartedAt(now);
    setExamDeadline(deadline);
    setAutoSubmittedDueToTime(false);
    setActiveReviewTab(false);
    setExamStatus('active');
  };

  // Submit Handler
  const handleSubmitExam = useCallback((isTimeExpired = false) => {
    if (examStatus === 'submitted') return;

    setExamStatus('submitted');
    setShowUnansweredConfirm(false);
    if (isTimeExpired) {
      setAutoSubmittedDueToTime(true);
    }

    const completedData = {
      status: 'submitted',
      examQuestions,
      answers,
      markedForReview,
      examStartedAt,
      examDeadline,
      timerMinutes,
      autoSubmittedDueToTime: isTimeExpired,
      completedAt: Date.now(),
    };

    try {
      sessionStorage.setItem(completedKey, JSON.stringify(completedData));
      sessionStorage.removeItem(sessionKey);
    } catch (_) {}

    if (typeof onSaveCompletedExam === 'function') {
      onSaveCompletedExam(completedData);
    }

    // Feed submitted answers to Focus Areas deterministically
    if (typeof onRecordQuizAttempt === 'function' && Array.isArray(examQuestions)) {
      examQuestions.forEach((q) => {
        const studentAns = answers[q.id];
        if (studentAns !== undefined) {
          const isCorrect = studentAns === q.correctAnswer;
          onRecordQuizAttempt({
            questionIndex: q.originalIndex !== undefined ? q.originalIndex : 0,
            question: q.question,
            topic: q.topic || undefined,
            selectedOption: studentAns,
            isCorrect,
            timestamp: Date.now(),
          });
        }
      });
    }
  }, [examStatus, examQuestions, answers, examStartedAt, examDeadline, timerMinutes, completedKey, sessionKey, onSaveCompletedExam, onRecordQuizAttempt]);

  // Timer interval countdown
  useEffect(() => {
    if (examStatus !== 'active' || !examDeadline) {
      setTimeRemainingSeconds(null);
      return;
    }

    const updateTimer = () => {
      const remainingMs = examDeadline - Date.now();
      if (remainingMs <= 0) {
        setTimeRemainingSeconds(0);
        handleSubmitExam(true);
      } else {
        setTimeRemainingSeconds(Math.ceil(remainingMs / 1000));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [examStatus, examDeadline, handleSubmitExam]);

  // Format Timer mm:ss
  const formatTime = (totalSec) => {
    if (totalSec === null || totalSec === undefined) return '';
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Score calculations
  const examResults = useMemo(() => {
    if (examStatus !== 'submitted' || examQuestions.length === 0) return null;

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const topicPerformance = {};

    examQuestions.forEach((q) => {
      const studentAns = answers[q.id];
      const isAnswered = studentAns !== undefined;
      const isCorrect = isAnswered && studentAns === q.correctAnswer;

      if (!isAnswered) {
        unansweredCount++;
      } else if (isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      if (q.topic) {
        if (!topicPerformance[q.topic]) {
          topicPerformance[q.topic] = { total: 0, correct: 0, incorrect: 0 };
        }
        topicPerformance[q.topic].total++;
        if (isCorrect) topicPerformance[q.topic].correct++;
        else if (isAnswered) topicPerformance[q.topic].incorrect++;
      }
    });

    const total = examQuestions.length;
    const percentage = Math.round((correctCount / total) * 100);

    const strongestTopics = Object.entries(topicPerformance)
      .filter(([_, stats]) => stats.correct > 0 && stats.incorrect === 0)
      .map(([topic]) => topic);

    const reviewTopics = Object.entries(topicPerformance)
      .filter(([_, stats]) => stats.incorrect > 0)
      .map(([topic]) => topic);

    return {
      total,
      correctCount,
      incorrectCount,
      unansweredCount,
      percentage,
      strongestTopics,
      reviewTopics,
    };
  }, [examStatus, examQuestions, answers]);

  // Retake exam
  const handleRetake = () => {
    setExamStatus('setup');
    setAnswers({});
    setMarkedForReview({});
    setCurrentIdx(0);
    setAutoSubmittedDueToTime(false);
    setActiveReviewTab(false);
    try {
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem(completedKey);
    } catch (_) {}
    if (typeof onSaveCompletedExam === 'function') {
      onSaveCompletedExam(null);
    }
  };

  if (!quiz?.length) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>No quiz questions available for exam mode.</p>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     1. SETUP SCREEN
     ───────────────────────────────────────────────────────────── */
  if (examStatus === 'setup') {
    return (
      <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '640px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 107, 44, 0.12)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
            }}
          >
            <GraduationCap size={24} color="var(--accent)" strokeWidth={2.2} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: '0 0 6px' }}>
            Exam Mode
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
            Test yourself under exam-style conditions using questions from this study material.
          </p>
        </div>

        {/* Configuration Card */}
        <div
          style={{
            padding: '24px',
            borderRadius: '14px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          }}
        >
          {/* Question Count Option */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              Question Count
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {countOptions.map((cnt) => {
                const isSelected = questionCountChoice === cnt;
                const label = cnt === totalAvailable ? `All (${cnt})` : `${cnt} questions`;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCountChoice(cnt)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      backgroundColor: isSelected ? 'rgba(255, 107, 44, 0.12)' : 'var(--surface-2)',
                      color: isSelected ? 'var(--accent)' : 'var(--text)',
                      fontSize: '13px',
                      fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Limit Option */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              Time Limit
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { min: 0, label: 'No timer' },
                { min: 10, label: '10 minutes' },
                { min: 20, label: '20 minutes' },
                { min: 30, label: '30 minutes' },
              ].map((item) => {
                const isSelected = timerMinutes === item.min;
                return (
                  <button
                    key={item.min}
                    type="button"
                    onClick={() => setTimerMinutes(item.min)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      backgroundColor: isSelected ? 'rgba(255, 107, 44, 0.12)' : 'var(--surface-2)',
                      color: isSelected ? 'var(--accent)' : 'var(--text)',
                      fontSize: '13px',
                      fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {item.min > 0 && <Clock size={13} />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Order Option */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              Question Order
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setIsShuffled(false)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${!isShuffled ? 'var(--accent)' : 'var(--border)'}`,
                  backgroundColor: !isShuffled ? 'rgba(255, 107, 44, 0.12)' : 'var(--surface-2)',
                  color: !isShuffled ? 'var(--accent)' : 'var(--text)',
                  fontSize: '13px',
                  fontWeight: !isShuffled ? 600 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <ListOrdered size={14} />
                Original order
              </button>
              <button
                type="button"
                onClick={() => setIsShuffled(true)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${isShuffled ? 'var(--accent)' : 'var(--border)'}`,
                  backgroundColor: isShuffled ? 'rgba(255, 107, 44, 0.12)' : 'var(--surface-2)',
                  color: isShuffled ? 'var(--accent)' : 'var(--text)',
                  fontSize: '13px',
                  fontWeight: isShuffled ? 600 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Shuffle size={14} />
                Shuffle questions
              </button>
            </div>
          </div>

          {/* Notice info */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--border)',
              fontSize: '12px',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
            }}
          >
            Answers and results will only be revealed after final exam submission.
          </div>

          {/* Start Exam Button */}
          <button
            type="button"
            onClick={handleStartExam}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '9px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'transform 0.15s ease',
            }}
          >
            <span>Start Exam</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     2. ACTIVE EXAM SCREEN
     ───────────────────────────────────────────────────────────── */
  if (examStatus === 'active') {
    const currentQ = examQuestions[currentIdx] || examQuestions[0];
    const totalQ = examQuestions.length;
    const currentAnswer = answers[currentQ.id];
    const isCurrentMarked = !!markedForReview[currentQ.id];
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = totalQ - answeredCount;
    const letters = ['A', 'B', 'C', 'D'];

    const handleSelectOption = (option) => {
      setAnswers((prev) => ({
        ...prev,
        [currentQ.id]: option,
      }));
    };

    const handleToggleMark = () => {
      setMarkedForReview((prev) => ({
        ...prev,
        [currentQ.id]: !prev[currentQ.id],
      }));
    };

    const handleAttemptSubmit = () => {
      if (unansweredCount > 0) {
        setShowUnansweredConfirm(true);
      } else {
        handleSubmitExam(false);
      }
    };

    return (
      <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '740px', margin: '0 auto' }}>
        {/* Top Header Row with Timer & Progress */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Exam in Progress
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                • Question {currentIdx + 1} of {totalQ}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>{answeredCount} answered</span>
              <span>•</span>
              <span>{unansweredCount} unanswered</span>
            </div>
          </div>

          {/* Countdown Timer Badge if enabled */}
          {timeRemainingSeconds !== null && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: timeRemainingSeconds < 120 ? 'rgba(239, 68, 68, 0.12)' : 'var(--surface-2)',
                border: `1px solid ${timeRemainingSeconds < 120 ? 'rgba(239, 68, 68, 0.3)' : 'var(--border)'}`,
                color: timeRemainingSeconds < 120 ? 'var(--danger)' : 'var(--text)',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              <Clock size={14} color={timeRemainingSeconds < 120 ? 'var(--danger)' : 'var(--accent)'} />
              <span>{formatTime(timeRemainingSeconds)} remaining</span>
            </div>
          )}
        </div>

        {/* Question Navigator Grid */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '100px', overflowY: 'auto' }}>
            {examQuestions.map((q, idx) => {
              const isAns = answers[q.id] !== undefined;
              const isCurr = idx === currentIdx;
              const isMarked = !!markedForReview[q.id];

              let bg = 'var(--surface-2)';
              let borderColor = 'var(--border)';
              let color = 'var(--text-muted)';

              if (isCurr) {
                borderColor = 'var(--accent)';
                bg = 'rgba(255, 107, 44, 0.15)';
                color = 'var(--accent)';
              } else if (isAns) {
                bg = 'var(--surface)';
                borderColor = 'var(--text-subtle)';
                color = 'var(--text)';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  title={`Question ${idx + 1}${isMarked ? ' (Marked for review)' : ''}`}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '6px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: bg,
                    color,
                    fontSize: '12px',
                    fontWeight: isCurr ? 700 : 500,
                    cursor: 'pointer',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.12s ease',
                  }}
                >
                  <span>{idx + 1}</span>
                  {isMarked && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '2px',
                        right: '2px',
                        width: '5px',
                        height: '5px',
                        borderRadius: '50%',
                        backgroundColor: '#F59E0B',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Box */}
        <div
          style={{
            padding: '18px 20px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
              Question {currentIdx + 1}
            </span>
            <button
              type="button"
              onClick={handleToggleMark}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: isCurrentMarked ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                color: isCurrentMarked ? '#F59E0B' : 'var(--text-subtle)',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Bookmark size={12} fill={isCurrentMarked ? '#F59E0B' : 'none'} />
              <span>{isCurrentMarked ? 'Marked' : 'Mark for review'}</span>
            </button>
          </div>
          <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5, margin: 0 }}>
            {currentQ.question}
          </p>
        </div>

        {/* Answer Options (No immediate correctness feedback) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {currentQ.options.map((option, i) => {
            const isSelected = currentAnswer === option;

            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectOption(option)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                  backgroundColor: isSelected ? 'rgba(255, 107, 44, 0.08)' : 'var(--surface)',
                  color: isSelected ? 'var(--text)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: '24px',
                    height: '24px',
                    borderRadius: '5px',
                    border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                    backgroundColor: isSelected ? 'var(--accent)' : 'var(--surface-2)',
                    color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  {letters[i]}
                </span>
                <span style={{ fontSize: '13px', lineHeight: 1.5, flex: 1, wordBreak: 'break-word' }}>
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Navigation Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setCurrentIdx((c) => Math.max(0, c - 1))}
            disabled={currentIdx === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 500,
              cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
              opacity: currentIdx === 0 ? 0.4 : 1,
            }}
          >
            <ChevronLeft size={15} />
            Previous
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            {currentIdx < totalQ - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((c) => c + 1)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Next
                <ChevronRight size={15} />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleAttemptSubmit}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: currentIdx === totalQ - 1 ? 'var(--accent)' : 'var(--surface-2)',
                color: currentIdx === totalQ - 1 ? '#FFFFFF' : 'var(--accent)',
                border: currentIdx === totalQ - 1 ? 'none' : '1px solid rgba(255, 107, 44, 0.3)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Check size={14} />
              Submit Exam
            </button>
          </div>
        </div>

        {/* Confirmation Modal for Unanswered Questions */}
        {showUnansweredConfirm && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '16px',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '14px',
                padding: '24px',
                boxShadow: '0 16px 36px rgba(0,0,0,0.4)',
                textAlign: 'center',
              }}
            >
              <AlertCircle size={32} color="#F59E0B" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
                Unanswered Questions
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px', lineHeight: 1.5 }}>
                You still have {unansweredCount} unanswered {unansweredCount === 1 ? 'question' : 'questions'}. Submit exam anyway?
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => setShowUnansweredConfirm(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Continue Exam
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitExam(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'var(--danger)',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Submit Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     3. RESULT & REVIEW SCREEN
     ───────────────────────────────────────────────────────────── */
  if (examStatus === 'submitted' && examResults) {
    const { total, correctCount, incorrectCount, unansweredCount, percentage, strongestTopics, reviewTopics } = examResults;

    const grade =
      percentage >= 80 ? { label: 'Excellent understanding', color: 'var(--success)' } :
      percentage >= 60 ? { label: 'Good effort, review key areas', color: '#3B82F6' } :
                         { label: 'Requires further review', color: 'var(--accent)' };

    return (
      <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '720px', margin: '0 auto' }}>
        {/* Time expired banner if triggered by countdown */}
        {autoSubmittedDueToTime && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: 'var(--danger)',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '16px',
            }}
          >
            <Clock size={14} />
            <span>Time expired — exam submitted automatically.</span>
          </div>
        )}

        {/* Score Block */}
        <div
          style={{
            padding: '28px 20px',
            textAlign: 'center',
            borderRadius: '14px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            marginBottom: '20px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>
            Exam Results
          </span>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text)', margin: '4px 0 12px' }}>
            Exam Complete
          </h2>
          <p style={{ fontSize: '42px', fontWeight: 900, letterSpacing: '-0.04em', color: grade.color, margin: '0 0 2px' }}>
            {correctCount}<span style={{ fontSize: '20px', color: 'var(--text-subtle)', fontWeight: 600 }}> / {total}</span>
          </p>
          <p style={{ fontSize: '13px', fontWeight: 600, color: grade.color, margin: 0 }}>
            {grade.label} ({percentage}%)
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '24px',
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--success)', margin: 0 }}>{correctCount}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>Correct</p>
            </div>
            <div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: incorrectCount > 0 ? 'var(--danger)' : 'var(--text-subtle)', margin: 0 }}>{incorrectCount}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>Incorrect</p>
            </div>
            {unansweredCount > 0 && (
              <div>
                <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-subtle)', margin: 0 }}>{unansweredCount}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>Unanswered</p>
              </div>
            )}
          </div>
        </div>

        {/* Topic Summaries */}
        {(strongestTopics.length > 0 || reviewTopics.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            {strongestTopics.length > 0 && (
              <div style={{ padding: '14px 16px', borderRadius: '10px', backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--success)', letterSpacing: '0.04em' }}>
                  Strongest Topics
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                  {strongestTopics.map((topic, i) => (
                    <span key={i} style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', backgroundColor: 'var(--surface)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {reviewTopics.length > 0 && (
              <div style={{ padding: '14px 16px', borderRadius: '10px', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--danger)', letterSpacing: '0.04em' }}>
                  Topics to Review
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                  {reviewTopics.map((topic, i) => (
                    <span key={i} style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', backgroundColor: 'var(--surface)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <button
            type="button"
            onClick={() => setActiveReviewTab((prev) => !prev)}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {activeReviewTab ? 'Hide Answers' : 'Review Answers'}
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab?.('focus')}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 107, 44, 0.3)',
              backgroundColor: 'rgba(255, 107, 44, 0.08)',
              color: 'var(--accent)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Target size={14} />
            Practice Focus Areas
          </button>

          <button
            type="button"
            onClick={handleRetake}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RotateCcw size={14} />
            Retake Exam
          </button>
        </div>

        {/* Detailed Question Review Breakdown */}
        {activeReviewTab && (
          <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-subtle)' }}>
                Question Breakdown
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{total} questions</span>
            </div>

            {examQuestions.map((q, idx) => {
              const studentAns = answers[q.id];
              const isAnswered = studentAns !== undefined;
              const isCorrect = isAnswered && studentAns === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${isCorrect ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                    backgroundColor: isCorrect ? 'rgba(16,185,129,0.04)' : 'rgba(239,68,68,0.04)',
                  }}
                >
                  {isCorrect ? (
                    <CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <XCircle size={16} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', margin: '0 0 6px' }}>
                      {idx + 1}. {q.question}
                    </p>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      <p style={{ margin: '2px 0' }}>
                        Your answer:{' '}
                        <span style={{ color: isCorrect ? 'var(--success)' : 'var(--danger)', fontWeight: isCorrect ? 600 : 400 }}>
                          {isAnswered ? studentAns : 'Not answered'}
                        </span>
                      </p>
                      {!isCorrect && (
                        <p style={{ margin: '2px 0' }}>
                          Correct answer:{' '}
                          <span style={{ color: 'var(--success)', fontWeight: 600 }}>{q.correctAnswer}</span>
                        </p>
                      )}
                      {q.explanation && (
                        <p style={{ margin: '4px 0 0', fontSize: '11px', color: 'var(--text-subtle)', lineHeight: 1.5 }}>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return null;
}
