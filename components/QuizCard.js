'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronRight,
  GraduationCap,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import ExamMode from '@/components/ExamMode';
import {
  sanitizeQuestionBank,
  selectPracticeQuestions,
  deduplicateQuestions
} from '@/lib/questionBank';

export default function QuizCard({
  quiz = [],
  sessionData = null,
  quizAttempts = [],
  summary = '',
  lastQuizSubmode = 'practice',
  latestCompletedExam = null,
  practiceQuestionIndex = 0,
  practiceQuestionIds = [],
  onUpdateQuizSubmode,
  onSaveCompletedExam,
  onUpdatePracticeQuestionIndex,
  onUpdatePracticeQuestionIds,
  onUpdateQuestionBank,
  onRecordQuizAttempt,
  onNavigateTab,
}) {
  const [quizMode, setQuizMode] = useState(lastQuizSubmode || 'practice');

  // Master Question Bank
  const questionBank = useMemo(() => sanitizeQuestionBank(quiz || []), [quiz]);

  // One-time question bank expansion state for older sessions (< 10 questions)
  const [isExpanding, setIsExpanding] = useState(false);
  const [expansionError, setExpansionError] = useState(null);
  const expansionAttemptedRef = useRef(false);

  // Active 5-question Practice subset
  const [practiceIds, setPracticeIds] = useState(() => {
    if (Array.isArray(practiceQuestionIds) && practiceQuestionIds.length > 0) {
      const valid = practiceQuestionIds.filter((id) => questionBank.some((q) => q.id === id));
      if (valid.length > 0) return valid;
    }
    const initialSubset = selectPracticeQuestions(questionBank, 5);
    return initialSubset.map((q) => q.id);
  });

  // Ensure practiceIds are valid and synced with parent
  useEffect(() => {
    if (questionBank.length === 0) return;
    if (Array.isArray(practiceQuestionIds) && practiceQuestionIds.length > 0) {
      const valid = practiceQuestionIds.filter((id) => questionBank.some((q) => q.id === id));
      if (valid.length > 0) {
        setPracticeIds(valid);
        return;
      }
    }
    const initialSubset = selectPracticeQuestions(questionBank, 5);
    const ids = initialSubset.map((q) => q.id);
    setPracticeIds(ids);
    if (typeof onUpdatePracticeQuestionIds === 'function') {
      onUpdatePracticeQuestionIds(ids);
    }
  }, [questionBank]); // eslint-disable-line react-hooks/exhaustive-deps

  const activePracticeQuestions = useMemo(() => {
    if (questionBank.length === 0) return [];
    const list = practiceIds.map((id) => questionBank.find((q) => q.id === id)).filter(Boolean);
    if (list.length > 0) return list;
    return questionBank.slice(0, Math.min(5, questionBank.length));
  }, [practiceIds, questionBank]);

  // Practice answers and index
  const [answers, setAnswers] = useState(() => {
    if (Array.isArray(quizAttempts) && quizAttempts.length > 0) {
      const map = {};
      quizAttempts.forEach((att) => {
        if (typeof att.questionIndex === 'number' && att.selectedOption) {
          map[att.questionIndex] = att.selectedOption;
        }
      });
      return map;
    }
    return {};
  });

  const [currentQuestion, setCurrent] = useState(() => {
    if (
      typeof practiceQuestionIndex === 'number' &&
      practiceQuestionIndex >= 0 &&
      practiceQuestionIndex < (activePracticeQuestions?.length || 5)
    ) {
      return practiceQuestionIndex;
    }
    return 0;
  });

  const [showScore, setShowScore] = useState(false);

  // Trigger one-time expansion if session has fewer than 10 questions and hasn't been expanded
  const triggerOneTimeExpansion = () => {
    if (isExpanding || questionBank.length === 0) return;
    setIsExpanding(true);
    setExpansionError(null);

    fetch('/api/expand-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documentText: sessionData?.documentText || '',
        summary: summary || sessionData?.summary || '',
        keyPoints: sessionData?.keyPoints || [],
        existingQuestions: questionBank,
        targetCount: 15 - questionBank.length,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setIsExpanding(false);
        if (data.success && Array.isArray(data.newQuestions) && data.newQuestions.length > 0) {
          const merged = deduplicateQuestions(data.newQuestions, questionBank);
          const combined = [...questionBank, ...merged];
          if (typeof onUpdateQuestionBank === 'function') {
            onUpdateQuestionBank(combined, true);
          }
        } else {
          if (typeof onUpdateQuestionBank === 'function') {
            onUpdateQuestionBank(questionBank, true);
          }
        }
      })
      .catch((err) => {
        console.warn('One-time Question Bank expansion error:', err);
        setIsExpanding(false);
        setExpansionError('Could not expand questions automatically.');
      });
  };

  useEffect(() => {
    if (
      questionBank.length > 0 &&
      questionBank.length < 10 &&
      !sessionData?.quizExpanded &&
      !expansionAttemptedRef.current
    ) {
      expansionAttemptedRef.current = true;
      triggerOneTimeExpansion();
    }
  }, [questionBank.length, sessionData?.quizExpanded]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!questionBank?.length) {
    return <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No quiz questions available.</p>;
  }

  const total = activePracticeQuestions.length;
  const score = activePracticeQuestions.reduce(
    (acc, q, i) => acc + (answers[i] === q.correctAnswer ? 1 : 0),
    0
  );
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const handleSwitchMode = (newMode) => {
    setQuizMode(newMode);
    if (typeof onUpdateQuizSubmode === 'function') {
      onUpdateQuizSubmode(newMode);
    }
  };

  const handleSelect = (qi, option) => {
    if (answers[qi] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qi]: option }));

    const targetQ = activePracticeQuestions[qi];
    if (targetQ && typeof onRecordQuizAttempt === 'function') {
      const isCorrect = option === targetQ.correctAnswer;
      // Find original index in master questionBank
      const masterIdx = questionBank.findIndex((q) => q.id === targetQ.id);
      onRecordQuizAttempt({
        questionIndex: masterIdx !== -1 ? masterIdx : qi,
        question: targetQ.question,
        topic: targetQ.topic || undefined,
        selectedOption: option,
        isCorrect,
        timestamp: Date.now(),
      });
    }
  };

  const handleNext = () => {
    if (currentQuestion < total - 1) {
      const nextIdx = currentQuestion + 1;
      setCurrent(nextIdx);
      if (typeof onUpdatePracticeQuestionIndex === 'function') {
        onUpdatePracticeQuestionIndex(nextIdx);
      }
    } else {
      setShowScore(true);
    }
  };

  const handleReset = () => {
    // If more questions available in the bank, select a different set of 5
    if (questionBank.length > activePracticeQuestions.length) {
      const nextSet = selectPracticeQuestions(questionBank, 5, practiceIds);
      const nextIds = nextSet.map((q) => q.id);
      setPracticeIds(nextIds);
      if (typeof onUpdatePracticeQuestionIds === 'function') {
        onUpdatePracticeQuestionIds(nextIds);
      }
    }
    setAnswers({});
    setCurrent(0);
    setShowScore(false);
    if (typeof onUpdatePracticeQuestionIndex === 'function') {
      onUpdatePracticeQuestionIndex(0);
    }
  };

  return (
    <div>
      {/* ── Mode Switcher Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '14px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
            {quizMode === 'exam' ? 'Exam Mode' : 'Quiz Practice'}
          </h2>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 107, 44, 0.1)',
              color: 'var(--accent)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
            }}
          >
            {quizMode === 'exam'
              ? `${questionBank.length} questions in bank`
              : `${total} of ${questionBank.length} questions`}
          </span>
        </div>

        {/* Mode Pill Group */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '3px',
            borderRadius: '8px',
            backgroundColor: 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          <button
            type="button"
            onClick={() => handleSwitchMode('practice')}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: quizMode === 'practice' ? 'var(--surface)' : 'transparent',
              color: quizMode === 'practice' ? 'var(--text)' : 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: quizMode === 'practice' ? 600 : 500,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              boxShadow: quizMode === 'practice' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <BrainCircuit size={13} color={quizMode === 'practice' ? 'var(--accent)' : 'currentColor'} />
            <span>Practice</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchMode('exam')}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: quizMode === 'exam' ? 'var(--surface)' : 'transparent',
              color: quizMode === 'exam' ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: quizMode === 'exam' ? 600 : 500,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              boxShadow: quizMode === 'exam' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <GraduationCap size={13} color={quizMode === 'exam' ? 'var(--accent)' : 'currentColor'} />
            <span>Exam Mode</span>
          </button>
        </div>
      </div>

      {/* One-time expansion notification if actively loading */}
      {isExpanding && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            padding: '10px 14px',
            marginBottom: '18px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 107, 44, 0.08)',
            border: '1px solid rgba(255, 107, 44, 0.22)',
            fontSize: '12px',
            color: 'var(--text)',
          }}
        >
          <div
            style={{
              width: '13px',
              height: '13px',
              borderRadius: '50%',
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)',
              animation: 'spin 0.8s linear infinite',
              flexShrink: 0,
            }}
          />
          <span style={{ fontWeight: 500 }}>Preparing more practice questions...</span>
        </div>
      )}

      {/* ── Content by Mode ── */}
      {quizMode === 'exam' ? (
        <ExamMode
          quiz={questionBank}
          summary={summary}
          completedExam={latestCompletedExam}
          practiceQuestionIds={practiceIds}
          onSaveCompletedExam={onSaveCompletedExam}
          onRecordQuizAttempt={onRecordQuizAttempt}
          onNavigateTab={onNavigateTab}
        />
      ) : showScore ? (
        /* ── Score screen ── */
        (() => {
          const incorrectCount = total - score;
          const grade =
            pct >= 80
              ? { label: 'Excellent understanding', color: 'var(--success)' }
              : pct >= 60
              ? { label: 'Good effort, review key areas', color: '#3B82F6' }
              : { label: 'Requires further review', color: 'var(--accent)' };

          return (
            <div className="animate-fade-in-up">
              {/* Score block */}
              <div
                style={{
                  padding: '28px 20px',
                  textAlign: 'center',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  marginBottom: '24px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--accent)',
                  }}
                >
                  Active Recall Results
                </span>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: '4px 0 12px' }}>
                  Quiz Complete
                </h2>
                <p
                  style={{
                    fontSize: '42px',
                    fontWeight: 900,
                    letterSpacing: '-0.04em',
                    color: grade.color,
                    margin: '0 0 2px',
                  }}
                >
                  {score}
                  <span style={{ fontSize: '20px', color: 'var(--text-subtle)', fontWeight: 600 }}> / {total}</span>
                </p>
                <p style={{ fontSize: '13px', fontWeight: 600, color: grade.color, margin: 0 }}>
                  {grade.label} ({pct}%)
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '20px',
                    marginTop: '18px',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--success)', margin: 0 }}>{score}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>Correct Answers</p>
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: incorrectCount > 0 ? 'var(--danger)' : 'var(--text-subtle)',
                        margin: 0,
                      }}
                    >
                      {incorrectCount}
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>To Review</p>
                  </div>
                </div>
              </div>

              {/* Review list */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <p
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: 'var(--text-subtle)',
                    margin: 0,
                  }}
                >
                  Question Breakdown
                </p>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{total} questions</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                {activePracticeQuestions.map((q, i) => {
                  const correct = answers[i] === q.correctAnswer;
                  return (
                    <div
                      key={q.id || i}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '12px 14px',
                        borderRadius: '8px',
                        border: `1px solid ${correct ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                        backgroundColor: correct ? 'rgba(16,185,129,0.04)' : 'rgba(239,68,68,0.04)',
                      }}
                    >
                      {correct ? (
                        <CheckCircle2
                          size={16}
                          strokeWidth={2}
                          color="var(--success)"
                          style={{ flexShrink: 0, marginTop: '2px' }}
                        />
                      ) : (
                        <XCircle
                          size={16}
                          strokeWidth={2}
                          color="var(--danger)"
                          style={{ flexShrink: 0, marginTop: '2px' }}
                        />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'var(--text)',
                            marginBottom: correct ? 0 : '4px',
                          }}
                        >
                          {q.question}
                        </p>
                        {!correct && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            <p style={{ margin: '2px 0' }}>
                              Your answer: <span style={{ color: 'var(--danger)' }}>{answers[i] || 'Not answered'}</span>
                            </p>
                            <p style={{ margin: '2px 0' }}>
                              Correct: <span style={{ color: 'var(--success)', fontWeight: 600 }}>{q.correctAnswer}</span>
                            </p>
                            {q.explanation && (
                              <p
                                style={{
                                  margin: '4px 0 0',
                                  fontSize: '11px',
                                  color: 'var(--text-subtle)',
                                  lineHeight: 1.5,
                                }}
                              >
                                {q.explanation}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleReset}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: 'none',
                    backgroundColor: 'var(--accent)',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  <RotateCcw size={14} strokeWidth={2} />
                  {questionBank.length > total ? 'Practice Different Questions' : 'Study Again'}
                </button>
                <button
                  onClick={() => (window.location.href = '/dashboard')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  Return to Workspace
                </button>
              </div>
            </div>
          );
        })()
      ) : (
        /* ── Practice Question screen ── */
        (() => {
          const q = activePracticeQuestions[currentQuestion];
          if (!q) return null;
          const selected = answers[currentQuestion];
          const answered = selected !== undefined;
          const letters = ['A', 'B', 'C', 'D'];

          return (
            <div>
              {/* Question progress */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Question {currentQuestion + 1} of {total}
                </span>
                {q.topic && (
                  <span
                    style={{
                      fontSize: '11px',
                      color: 'var(--text-subtle)',
                      backgroundColor: 'var(--surface-2)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {q.topic}
                  </span>
                )}
              </div>

              {/* Progress Bar */}
              <div
                style={{
                  height: '2px',
                  backgroundColor: 'var(--border)',
                  borderRadius: '9999px',
                  overflow: 'hidden',
                  marginBottom: '20px',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${((currentQuestion + 1) / total) * 100}%`,
                    backgroundColor: 'var(--accent)',
                    borderRadius: '9999px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>

              {/* Question Box */}
              <div
                style={{
                  padding: '18px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg)',
                  marginBottom: '16px',
                }}
              >
                <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5, margin: 0 }}>
                  {q.question}
                </p>
              </div>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {q.options.map((option, i) => {
                  const isSelected = selected === option;
                  const isCorrect = option === q.correctAnswer;

                  let borderColor = 'var(--border)';
                  let bgColor = 'var(--surface)';
                  let textColor = 'var(--text-muted)';
                  let opacity = 1;

                  if (answered) {
                    if (isCorrect) {
                      borderColor = 'rgba(16,185,129,0.4)';
                      bgColor = 'rgba(16,185,129,0.07)';
                      textColor = '#A7F3D0';
                    } else if (isSelected) {
                      borderColor = 'rgba(239,68,68,0.4)';
                      bgColor = 'rgba(239,68,68,0.07)';
                      textColor = '#FCA5A5';
                    } else {
                      opacity = 0.45;
                    }
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => handleSelect(currentQuestion, option)}
                      disabled={answered}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        textAlign: 'left',
                        padding: '11px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${borderColor}`,
                        backgroundColor: bgColor,
                        color: textColor,
                        cursor: answered ? 'default' : 'pointer',
                        opacity,
                        transition: 'all 0.15s',
                      }}
                    >
                      <span
                        style={{
                          flexShrink: 0,
                          width: '24px',
                          height: '24px',
                          borderRadius: '5px',
                          border: `1px solid ${borderColor}`,
                          backgroundColor:
                            answered && isCorrect
                              ? 'rgba(16,185,129,0.2)'
                              : answered && isSelected
                              ? 'rgba(239,68,68,0.2)'
                              : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: textColor,
                        }}
                      >
                        {letters[i]}
                      </span>
                      <span style={{ fontSize: '13px', lineHeight: 1.5, wordBreak: 'break-word', flex: 1 }}>
                        {option}
                      </span>
                      {answered && isCorrect && (
                        <CheckCircle2
                          size={15}
                          strokeWidth={2}
                          color="var(--success)"
                          style={{ marginLeft: 'auto', flexShrink: 0 }}
                        />
                      )}
                      {answered && isSelected && !isCorrect && (
                        <XCircle
                          size={15}
                          strokeWidth={2}
                          color="var(--danger)"
                          style={{ marginLeft: 'auto', flexShrink: 0 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {answered && (
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--bg)',
                    marginBottom: '16px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--text-subtle)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      marginBottom: '6px',
                    }}
                  >
                    Explanation
                  </p>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                    {q.explanation}
                  </p>
                </div>
              )}

              {/* Next button */}
              {answered && (
                <button
                  onClick={handleNext}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: 'none',
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: 600,
                    transition: 'opacity 0.15s',
                  }}
                >
                  {currentQuestion < total - 1 ? 'Next question' : 'View score'}
                  <ChevronRight size={16} strokeWidth={2} />
                </button>
              )}
            </div>
          );
        })()
      )}
    </div>
  );
}
