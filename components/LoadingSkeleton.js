/**
 * components/LoadingSkeleton.js
 * Professional, calm academic loading state for document synthesis.
 * Displays sequential progress stages without fake percentages.
 */

'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Sparkles, Brain, ListChecks, CheckCircle2 } from 'lucide-react';

const STAGES = [
  { label: 'Reading your document', detail: 'Extracting clean text and structure from your notes' },
  { label: 'Identifying key concepts', detail: 'Isolating definitions, formulas, and core mechanisms' },
  { label: 'Creating your summary', detail: 'Synthesizing concise, high-yield revision points' },
  { label: 'Generating practice questions', detail: 'Formulating active recall multiple-choice questions' },
  { label: 'Finalizing your study session', detail: 'Organizing results for your study workspace' },
];

export default function LoadingSkeleton({ fileName = 'Study Notes' }) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < STAGES.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  const cleanFileName = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ') || 'Study Notes';

  return (
    <div
      style={{
        padding: '36px 20px',
        textAlign: 'center',
        maxWidth: '480px',
        margin: '0 auto',
      }}
      className="animate-fade-in-up"
    >
      {/* Clean Spinner */}
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '2px solid var(--border)',
          borderTopColor: 'var(--accent)',
          animation: 'spin 0.9s linear infinite',
          margin: '0 auto 20px',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Document title */}
      <h3
        style={{
          fontSize: '16px',
          fontWeight: 700,
          color: 'var(--text)',
          margin: '0 0 6px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {cleanFileName}
      </h3>

      {/* Active Stage Label */}
      <p
        style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--accent)',
          margin: '0 0 4px',
          transition: 'all 0.2s ease',
        }}
      >
        {STAGES[currentStep].label}...
      </p>

      {/* Stage Detail */}
      <p
        style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          margin: '0 0 24px',
          lineHeight: 1.5,
        }}
      >
        {STAGES[currentStep].detail}
      </p>

      {/* Step Indicators */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '6px',
          maxWidth: '240px',
          margin: '0 auto 20px',
        }}
      >
        {STAGES.map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: '3px',
              borderRadius: '9999px',
              backgroundColor: i <= currentStep ? 'var(--accent)' : 'var(--border)',
              transition: 'background-color 0.4s ease',
            }}
          />
        ))}
      </div>

      <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>
        Powered by Google Gemini AI · Private in-memory processing
      </p>
    </div>
  );
}
