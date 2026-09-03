/**
 * ProductMockup.js
 * Interactive live preview card matching modern study SaaS mockups.
 * Shows active note summarization & quiz feedback in real-time.
 */

'use client';

import { useState } from 'react';
import { FileText, CheckCircle2, Sparkles, BrainCircuit, ListChecks, Zap, Globe2 } from 'lucide-react';

export default function ProductMockup() {
  const [activeTab, setActiveTab] = useState('summary');
  const [selectedQuiz, setSelectedQuiz] = useState('B');

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '520px',
        borderRadius: '20px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4), 0 0 35px rgba(255, 107, 44, 0.12)',
        overflow: 'hidden',
        position: 'relative',
      }}
      className="animate-fade-in-up"
    >
      {/* Window Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--surface-2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#EF4444', opacity: 0.8 }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F59E0B', opacity: 0.8 }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10B981', opacity: 0.8 }} />
          <span style={{ fontSize: '11px', color: 'var(--text-subtle)', marginLeft: '8px', fontWeight: 500 }}>
            Cellular_Biology_Chapter4.pdf
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '2px 8px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
          }}
        >
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
          <span style={{ fontSize: '10px', color: 'var(--success)', fontWeight: 600 }}>Gemini 3.6 Active</span>
        </div>
      </div>

      {/* Internal Mini-Nav */}
      <div
        style={{
          display: 'flex',
          padding: '8px 12px',
          gap: '6px',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--surface)',
        }}
      >
        {[
          { id: 'summary', label: 'Summary', icon: FileText },
          { id: 'keypoints', label: 'Key Points', icon: ListChecks },
          { id: 'quiz', label: 'Active Quiz', icon: BrainCircuit },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === id ? 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)' : 'var(--surface-2)',
              color: activeTab === id ? '#FFFFFF' : 'var(--text-muted)',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      {/* Preview Content Body */}
      <div style={{ padding: '20px 22px', minHeight: '230px' }}>
        {activeTab === 'summary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)' }}>
                Mitochondrial ATP Synthesis & Cellular Respiration
              </span>
              <span style={{ fontSize: '10px', color: '#FF6B2C', fontWeight: 600 }}>240 words</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Mitochondria generate the majority of cellular ATP via oxidative phosphorylation across the inner membrane.
              Electrons from NADH and FADH2 move along the electron transport chain, creating a proton gradient that drives ATP synthase.
            </p>
            <div
              style={{
                display: 'flex',
                gap: '8px',
                marginTop: '4px',
                padding: '8px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 107, 44, 0.08)',
                border: '1px solid rgba(255, 107, 44, 0.2)',
              }}
            >
              <Zap size={14} color="#FF6B2C" style={{ flexShrink: 0, marginTop: '1px' }} />
              <p style={{ fontSize: '11px', color: 'var(--text)', margin: 0 }}>
                <strong>Exam Tip:</strong> High yield topic for MCAT & Semester finals (frequently tested on proton motive force).
              </p>
            </div>
          </div>
        )}

        {activeTab === 'keypoints' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              'Glycolysis occurs in cytoplasm (net yield: 2 ATP, 2 NADH).',
              'Krebs cycle takes place in the mitochondrial matrix.',
              'Oxygen acts as the terminal electron acceptor in complex IV.',
              'Proton motive force powers ATP Synthase F0-F1 rotor complex.',
            ].map((point, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--surface-2)',
                  fontSize: '11px',
                  color: 'var(--text)',
                }}
              >
                <span
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 107, 44, 0.2)',
                    color: '#FF6B2C',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ lineHeight: 1.5 }}>{point}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'quiz' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
              1. What is the final electron acceptor in the electron transport chain?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'A', text: 'NAD+' },
                { id: 'B', text: 'Molecular Oxygen (O2)' },
                { id: 'C', text: 'Cytochrome c' },
                { id: 'D', text: 'Pyruvate' },
              ].map(({ id, text }) => {
                const isCorrect = id === 'B';
                const isSelected = selectedQuiz === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedQuiz(id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: `1px solid ${isCorrect && isSelected ? 'rgba(16, 185, 129, 0.5)' : 'var(--border)'}`,
                      backgroundColor: isCorrect && isSelected ? 'rgba(16, 185, 129, 0.1)' : 'var(--surface-2)',
                      color: 'var(--text)',
                      fontSize: '11px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '4px',
                        backgroundColor: isCorrect && isSelected ? 'var(--success)' : 'var(--border)',
                        color: isCorrect && isSelected ? '#fff' : 'var(--text-muted)',
                        fontSize: '10px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {id}
                    </span>
                    <span style={{ flex: 1 }}>{text}</span>
                    {isCorrect && isSelected && <CheckCircle2 size={13} color="var(--success)" />}
                  </button>
                );
              })}
            </div>
            {selectedQuiz === 'B' && (
              <div style={{ padding: '6px 10px', borderRadius: '6px', backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <span style={{ fontSize: '10px', color: 'var(--success)', fontWeight: 600 }}>
                  ✓ Correct: Oxygen accepts electrons and hydrogen ions to form H2O.
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Speed Metric Badge */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          right: '14px',
          padding: '4px 10px',
          borderRadius: '9999px',
          backgroundColor: 'var(--surface-3)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
      >
        <Sparkles size={11} color="#FF6B2C" />
        <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text)' }}>
          Processed in 1.8s
        </span>
      </div>
    </div>
  );
}
