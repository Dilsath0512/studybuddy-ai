/**
 * SummaryCard.js — AI summary display. No emojis.
 */

import { FileText, Clock } from 'lucide-react';

export default function SummaryCard({ summary, filename }) {
  const wordCount = summary?.trim().split(/\s+/).filter(Boolean).length ?? 0;
  const readTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  const paragraphs = summary ? summary.split('\n\n').filter(p => p.trim()) : [];

  return (
    <div>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={17} strokeWidth={2} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>Document Summary</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-subtle)' }}>
            <Clock size={13} />
            <span>{readTimeMin} min read</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>• {wordCount} words</span>
        </div>
      </div>

      {/* Summary body */}
      <div style={{
        padding: '22px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--bg)',
        lineHeight: 1.75,
      }}>
        {paragraphs.length > 0 ? (
          paragraphs.map((para, idx) => (
            <p key={idx} style={{ fontSize: '14px', color: 'var(--text)', margin: idx > 0 ? '14px 0 0' : 0, lineHeight: 1.75 }}>
              {para}
            </p>
          ))
        ) : (
          <p style={{ fontSize: '14px', color: 'var(--text)', margin: 0 }}>
            {summary}
          </p>
        )}
      </div>
    </div>
  );
}
