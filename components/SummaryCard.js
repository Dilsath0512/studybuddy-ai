/**
 * SummaryCard.js — AI summary display. No emojis.
 */

import { FileText, Cpu } from 'lucide-react';

export default function SummaryCard({ summary, filename }) {
  const wordCount = summary?.trim().split(/\s+/).length ?? 0;

  return (
    <div>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={18} strokeWidth={1.75} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Summary</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cpu size={12} strokeWidth={1.75} color="var(--text-subtle)" />
          <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>Gemini AI</span>
        </div>
      </div>

      {/* Filename chip */}
      {filename && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '6px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
          marginBottom: '16px',
        }}>
          <FileText size={12} strokeWidth={1.75} color="var(--text-muted)" />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{filename}</span>
        </div>
      )}

      {/* Summary body */}
      <div style={{
        padding: '20px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--bg)',
        lineHeight: 1.75,
      }}>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          {summary}
        </p>
      </div>

      {/* Word count */}
      <p style={{ fontSize: '11px', color: 'var(--text-subtle)', textAlign: 'right', marginTop: '10px' }}>
        {wordCount} words
      </p>
    </div>
  );
}
