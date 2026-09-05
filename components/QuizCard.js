/**
 * QuizCard.js — Interactive MCQ quiz. No emojis.
 */

'use client';

import { useState } from 'react';
import { BrainCircuit, CheckCircle2, XCircle, RotateCcw, ChevronRight } from 'lucide-react';

export default function QuizCard({ quiz }) {
  const [answers, setAnswers]           = useState({});
  const [currentQuestion, setCurrent]   = useState(0);
  const [showScore, setShowScore]       = useState(false);

  if (!quiz?.length) {
    return <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No quiz questions available.</p>;
  }

  const total     = quiz.length;
  const score     = quiz.reduce((acc, q, i) => acc + (answers[i] === q.correctAnswer ? 1 : 0), 0);
  const pct       = Math.round((score / total) * 100);

  const handleSelect = (qi, option) => {
    if (answers[qi] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qi]: option }));
  };

  const handleNext  = () => currentQuestion < total - 1 ? setCurrent(c => c + 1) : setShowScore(true);
  const handleReset = () => { setAnswers({}); setCurrent(0); setShowScore(false); };

  /* ── Score screen ── */
  if (showScore) {
    const incorrectCount = total - score;
    const grade =
      pct >= 80 ? { label: 'Excellent understanding', color: 'var(--success)' } :
      pct >= 60 ? { label: 'Good effort, review key areas', color: '#3B82F6' } :
                  { label: 'Requires further review', color: 'var(--accent)' };

    return (
      <div className="animate-fade-in-up">
        {/* Score block */}
        <div style={{
          padding: '28px 20px',
          textAlign: 'center',
          borderRadius: '12px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
          marginBottom: '24px',
        }}>
          <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>
            Active Recall Results
          </span>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: '4px 0 12px' }}>
            Quiz Complete
          </h2>
          <p style={{ fontSize: '42px', fontWeight: 900, letterSpacing: '-0.04em', color: grade.color, margin: '0 0 2px' }}>
            {score}<span style={{ fontSize: '20px', color: 'var(--text-subtle)', fontWeight: 600 }}> / {total}</span>
          </p>
          <p style={{ fontSize: '13px', fontWeight: 600, color: grade.color, margin: 0 }}>{grade.label} ({pct}%)</p>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginTop: '18px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border)',
          }}>
            <div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: 'var(--success)', margin: 0 }}>{score}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>Correct Answers</p>
            </div>
            <div>
              <p style={{ fontSize: '16px', fontWeight: 700, color: incorrectCount > 0 ? 'var(--danger)' : 'var(--text-subtle)', margin: 0 }}>{incorrectCount}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>To Review</p>
            </div>
          </div>
        </div>

        {/* Review list */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-subtle)', margin: 0 }}>
            Question Breakdown
          </p>
          <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{total} questions</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
          {quiz.map((q, i) => {
            const correct = answers[i] === q.correctAnswer;
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: '10px',
                padding: '12px 14px', borderRadius: '8px',
                border: `1px solid ${correct ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                backgroundColor: correct ? 'rgba(16,185,129,0.04)' : 'rgba(239,68,68,0.04)',
              }}>
                {correct
                  ? <CheckCircle2 size={16} strokeWidth={2} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  : <XCircle size={16} strokeWidth={2} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                }
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: correct ? 0 : '4px' }}>{q.question}</p>
                  {!correct && (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      <p style={{ margin: '2px 0' }}>
                        Your answer: <span style={{ color: 'var(--danger)' }}>{answers[i] || 'Not answered'}</span>
                      </p>
                      <p style={{ margin: '2px 0' }}>
                        Correct: <span style={{ color: 'var(--success)', fontWeight: 600 }}>{q.correctAnswer}</span>
                      </p>
                      {q.explanation && (
                        <p style={{ margin: '4px 0 0', fontSize: '11px', color: 'var(--text-subtle)', lineHeight: 1.5 }}>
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
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              padding: '10px 18px', borderRadius: '8px', cursor: 'pointer',
              border: 'none', backgroundColor: 'var(--accent)',
              color: '#FFFFFF', fontSize: '13px', fontWeight: 600,
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
            }}
          >
            <RotateCcw size={14} strokeWidth={2} />
            Study Again
          </button>
          <button
            onClick={() => window.location.href = '/dashboard'}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              padding: '10px 18px', borderRadius: '8px', cursor: 'pointer',
              border: '1px solid var(--border)', backgroundColor: 'var(--surface)',
              color: 'var(--text)', fontSize: '13px', fontWeight: 500,
            }}
          >
            Return to Workspace
          </button>
        </div>
      </div>
    );
  }

  /* ── Question screen ── */
  const q        = quiz[currentQuestion];
  const selected = answers[currentQuestion];
  const answered = selected !== undefined;
  const letters  = ['A', 'B', 'C', 'D'];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BrainCircuit size={18} strokeWidth={1.75} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Quiz</span>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
          {currentQuestion + 1} / {total}
        </span>
      </div>

      {/* Progress */}
      <div style={{
        height: '2px', backgroundColor: 'var(--border)',
        borderRadius: '9999px', overflow: 'hidden', marginBottom: '24px',
      }}>
        <div style={{
          height: '100%',
          width: `${((currentQuestion + 1) / total) * 100}%`,
          backgroundColor: 'var(--accent)',
          borderRadius: '9999px',
          transition: 'width 0.4s ease',
        }} />
      </div>

      {/* Question */}
      <div style={{
        padding: '18px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--bg)',
        marginBottom: '16px',
      }}>
        <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.5, margin: 0 }}>
          {q.question}
        </p>
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        {q.options.map((option, i) => {
          const isSelected = selected === option;
          const isCorrect  = option === q.correctAnswer;

          let borderColor = 'var(--border)';
          let bgColor     = 'var(--surface)';
          let textColor   = 'var(--text-muted)';
          let opacity     = 1;

          if (answered) {
            if (isCorrect)       { borderColor = 'rgba(16,185,129,0.4)';  bgColor = 'rgba(16,185,129,0.07)'; textColor = '#A7F3D0'; }
            else if (isSelected) { borderColor = 'rgba(239,68,68,0.4)';   bgColor = 'rgba(239,68,68,0.07)';  textColor = '#FCA5A5'; }
            else                 { opacity = 0.45; }
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(currentQuestion, option)}
              disabled={answered}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                width: '100%', textAlign: 'left',
                padding: '11px 12px', borderRadius: '8px',
                border: `1px solid ${borderColor}`,
                backgroundColor: bgColor,
                color: textColor,
                cursor: answered ? 'default' : 'pointer',
                opacity, transition: 'all 0.15s',
              }}
            >
              <span style={{
                flexShrink: 0, width: '24px', height: '24px',
                borderRadius: '5px', border: `1px solid ${borderColor}`,
                backgroundColor: answered && isCorrect ? 'rgba(16,185,129,0.2)'
                               : answered && isSelected ? 'rgba(239,68,68,0.2)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: 700, color: textColor,
              }}>
                {letters[i]}
              </span>
              <span style={{ fontSize: '13px', lineHeight: 1.5, wordBreak: 'break-word', flex: 1 }}>{option}</span>
              {answered && isCorrect  && <CheckCircle2 size={15} strokeWidth={2} color="var(--success)" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
              {answered && isSelected && !isCorrect && <XCircle size={15} strokeWidth={2} color="var(--danger)" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {answered && (
        <div style={{
          padding: '14px 16px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
          marginBottom: '16px',
        }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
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
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            width: '100%', padding: '12px',
            borderRadius: '8px', cursor: 'pointer', border: 'none',
            backgroundColor: 'var(--accent)', color: '#fff',
            fontSize: '14px', fontWeight: 600, transition: 'opacity 0.15s',
          }}
        >
          {currentQuestion < total - 1 ? 'Next question' : 'View score'}
          <ChevronRight size={16} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
