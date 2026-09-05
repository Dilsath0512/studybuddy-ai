/**
 * ProductMockup.js
 * Interactive SaaS-grade product preview showing live note summarization,
 * concept breakdown, and active recall quiz feedback.
 */

'use client';

import { useState } from 'react';
import {
  FileText,
  BrainCircuit,
  CheckCircle2,
  Sparkles,
  ListChecks,
  Zap,
  Tag,
  Check,
  BarChart3,
  MessageSquare,
  Send,
} from 'lucide-react';

export default function ProductMockup() {
  const [activeTab, setActiveTab] = useState('summary');
  const [selectedQuiz, setSelectedQuiz] = useState('B');

  return (
    <div
      className="product-mockup-card animate-fade-in-up"
      style={{
        width: '100%',
        maxWidth: '540px',
        boxSizing: 'border-box',
        borderRadius: '18px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        boxShadow: '0 20px 50px -15px rgba(0, 0, 0, 0.4), 0 0 25px rgba(255, 107, 44, 0.1)',
        overflow: 'hidden',
        position: 'relative',
        margin: '0 auto',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* ── Realistic SaaS Window Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--surface-2)',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <div style={{ display: 'flex', gap: '5px' }}>
            <div style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#EF4444', opacity: 0.8 }} />
            <div style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F59E0B', opacity: 0.8 }} />
            <div style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#10B981', opacity: 0.8 }} />
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              marginLeft: '4px',
              padding: '2px 7px',
              borderRadius: '6px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              overflow: 'hidden',
              maxWidth: 'clamp(120px, 35vw, 190px)',
            }}
          >
            <FileText size={11} color="var(--accent)" />
            <span
              style={{
                fontSize: '11px',
                color: 'var(--text)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Biology_Notes_Ch4.pdf
            </span>
          </div>
        </div>

        {/* Sample Demonstration Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '2px 8px',
            borderRadius: '9999px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>
            Sample Study Analysis
          </span>
        </div>
      </div>

      {/* ── Document Analysis Metadata Bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 14px',
          backgroundColor: 'var(--surface-2)',
          borderBottom: '1px solid var(--border)',
          fontSize: '11px',
          color: 'var(--text-muted)',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Check size={12} color="var(--success)" strokeWidth={2.5} />
            Cellular Respiration & ATP Synthesis
          </span>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-subtle)', fontWeight: 500 }}>
          Interactive Demo Preview
        </div>
      </div>

      {/* ── Tab Selector (Horizontally scrollable for mobile) ── */}
      <div
        style={{
          display: 'flex',
          padding: '8px 10px',
          gap: '6px',
          borderBottom: '1px solid var(--border)',
          backgroundColor: 'var(--surface)',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
        }}
      >
        {[
          { id: 'summary', label: 'Summary', icon: FileText, count: '3 min read' },
          { id: 'keypoints', label: 'Key Takeaways', icon: ListChecks, count: '4 points' },
          { id: 'quiz', label: 'Active Recall Quiz', icon: BrainCircuit, count: '1 of 5' },
        ].map(({ id, label, icon: Icon, count }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 10px',
                borderRadius: '8px',
                border: isActive ? '1px solid rgba(255, 107, 44, 0.4)' : '1px solid transparent',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(255, 107, 44, 0.15) 0%, rgba(255, 61, 0, 0.08) 100%)'
                  : 'var(--surface-2)',
                color: isActive ? '#FF6B2C' : 'var(--text-muted)',
                fontSize: '11px',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={12} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{label}</span>
              <span
                style={{
                  fontSize: '9px',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  backgroundColor: isActive ? 'rgba(255, 107, 44, 0.2)' : 'var(--border)',
                  color: isActive ? '#FF6B2C' : 'var(--text-subtle)',
                  fontWeight: 600,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Content View Area ── */}
      <div className="mockup-content-area" style={{ padding: '16px 18px', minHeight: '235px', boxSizing: 'border-box' }}>
        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} className="animate-fade-in-up">
            {/* Concept Tags */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['Oxidative Phosphorylation', 'ATP Synthase', 'Proton Motive Force'].map((concept) => (
                <span
                  key={concept}
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Tag size={9} color="#FF6B2C" />
                  {concept}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                Mitochondrial ATP Synthesis & Electron Transport
              </h4>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
              Mitochondria produce the primary cellular energy currency (ATP) via oxidative phosphorylation.
              High-energy electrons from NADH and FADH₂ pass through complexes I–IV, pumping protons into the intermembrane space to generate an electrochemical proton motive force that drives ATP Synthase.
            </p>

            {/* High-Yield Callout */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                padding: '9px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 107, 44, 0.07)',
                border: '1px solid rgba(255, 107, 44, 0.22)',
              }}
            >
              <Zap size={14} color="#FF6B2C" style={{ flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: '11px', color: 'var(--text)', margin: 0, lineHeight: 1.5 }}>
                <strong style={{ color: '#FF6B2C' }}>High-Yield Concept:</strong> Questions frequently target the stoichiometry of ATP per NADH (~2.5 ATP) vs FADH₂ (~1.5 ATP).
              </p>
            </div>
          </div>
        )}

        {/* KEY POINTS TAB */}
        {activeTab === 'keypoints' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} className="animate-fade-in-up">
            {[
              { text: 'Glycolysis in cytoplasm yields net 2 ATP and 2 NADH per glucose.', tag: 'Phase 1' },
              { text: 'Pyruvate dehydrogenase converts pyruvate into Acetyl-CoA in the mitochondrial matrix.', tag: 'Link Reaction' },
              { text: 'Oxygen acts as the terminal electron acceptor in Complex IV to yield H₂O.', tag: 'Critical' },
              { text: 'Proton accumulation in the intermembrane space powers F₀-F₁ ATP Synthase rotor.', tag: 'Mechanism' },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '7px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  fontSize: '11px',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <span
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255, 107, 44, 0.15)',
                      color: '#FF6B2C',
                      fontSize: '10px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '1px',
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ lineHeight: 1.5 }}>{item.text}</span>
                </div>
                <span
                  style={{
                    fontSize: '9px',
                    fontWeight: 600,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text-subtle)',
                    border: '1px solid var(--border)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* QUIZ TAB */}
        {activeTab === 'quiz' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }} className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#FF6B2C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Question 1 of 5
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>Active Recall Mode</span>
            </div>

            <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
              What serves as the final electron acceptor in the mitochondrial electron transport chain?
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {[
                { id: 'A', text: 'Nicotinamide Adenine Dinucleotide (NAD⁺)' },
                { id: 'B', text: 'Molecular Oxygen (O₂)' },
                { id: 'C', text: 'Cytochrome c Oxidase' },
                { id: 'D', text: 'Pyruvate Dehydrogenase' },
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
                      border: `1px solid ${isSelected ? (isCorrect ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)') : 'var(--border)'}`,
                      backgroundColor: isSelected ? (isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.08)') : 'var(--surface-2)',
                      color: 'var(--text)',
                      fontSize: '11px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '4px',
                        backgroundColor: isSelected ? (isCorrect ? 'var(--success)' : 'var(--danger)') : 'var(--surface)',
                        border: `1px solid ${isSelected ? 'transparent' : 'var(--border)'}`,
                        color: isSelected ? '#fff' : 'var(--text-muted)',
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
                    {isSelected && isCorrect && <CheckCircle2 size={13} color="var(--success)" />}
                  </button>
                );
              })}
            </div>

            {selectedQuiz === 'B' && (
              <div
                style={{
                  padding: '7px 10px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.22)',
                  fontSize: '10px',
                  color: 'var(--text)',
                  lineHeight: 1.4,
                }}
              >
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓ Correct Explanation: </span>
                Molecular oxygen accepts 4 electrons and 4 protons at Complex IV, reducing to two water molecules.
              </div>
            )}
          </div>
        )}

        {/* ASK AI TAB PREVIEW */}
        {activeTab === 'ask' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} className="animate-fade-in-up">
            {/* Student question */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: '12px 12px 2px 12px',
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 500,
                  maxWidth: '85%',
                }}
              >
                Why is Complex IV called Cytochrome c Oxidase according to the text?
              </div>
            </div>

            {/* AI response */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              >
                <Sparkles size={12} color="var(--accent)" />
              </div>

              <div
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: '12px 12px 12px 2px',
                  backgroundColor: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  fontSize: '11px',
                  color: 'var(--text)',
                  lineHeight: 1.5,
                }}
              >
                <p style={{ margin: '0 0 6px' }}>
                  According to <strong>Chapter 4 (Section 3.2)</strong>, Complex IV oxidizes reduced Cytochrome c molecules by transferring their electrons to molecular oxygen (O₂), yielding H₂O while pumping 2 protons across the inner membrane.
                </p>

                {/* Source chips */}
                <div
                  style={{
                    paddingTop: '6px',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
                    Source:
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      fontSize: '10px',
                      fontWeight: 600,
                      color: 'var(--accent)',
                    }}
                  >
                    <FileText size={9} /> Page 4
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Status Bar / Sample Notice ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 14px',
          borderTop: '1px solid var(--border)',
          backgroundColor: 'var(--surface-2)',
          fontSize: '11px',
          color: 'var(--text-subtle)',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>Generated with Google Gemini AI</span>
        </div>
        <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Interactive Sample</span>
      </div>
    </div>
  );
}
