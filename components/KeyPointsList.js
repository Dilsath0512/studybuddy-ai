/**
 * KeyPointsList.js — Key points list. No emojis.
 */

import { ListChecks } from 'lucide-react';

export default function KeyPointsList({ keyPoints }) {
  if (!keyPoints?.length) {
    return <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No key points available.</p>;
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ListChecks size={18} strokeWidth={1.75} color="var(--accent)" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Key Points</span>
        </div>
        <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{keyPoints.length} items</span>
      </div>

      {/* List */}
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {keyPoints.map((point, i) => (
          <li
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '14px',
              padding: '14px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)',
              transition: 'border-color 0.15s',
            }}
          >
            {/* Index */}
            <span style={{
              flexShrink: 0,
              width: '22px',
              height: '22px',
              borderRadius: '5px',
              backgroundColor: 'var(--accent-dim)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent)',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '1px',
            }}>
              {i + 1}
            </span>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
              {point}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
