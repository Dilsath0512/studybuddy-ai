/**
 * HistoryItem.js — Single history card. No emojis.
 */

import { FileText, Clock, Trash2 } from 'lucide-react';

export default function HistoryItem({ item, onDelete }) {
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-hover)'}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        {/* Icon */}
        <div style={{
          flexShrink: 0,
          width: '36px', height: '36px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FileText size={16} strokeWidth={1.75} color="var(--text-muted)" />
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '4px' }}>
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
              {item.filename || 'Untitled document'}
            </p>
            <button
              onClick={() => onDelete(item.id)}
              aria-label="Delete"
              style={{
                flexShrink: 0, background: 'none', border: 'none',
                cursor: 'pointer', padding: '2px',
                color: 'var(--text-subtle)',
                display: 'flex', alignItems: 'center',
                transition: 'color 0.15s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-subtle)'}
            >
              <Trash2 size={14} strokeWidth={1.75} />
            </button>
          </div>

          {/* Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
            <Clock size={11} strokeWidth={1.75} color="var(--text-subtle)" />
            <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{formattedDate}</span>
          </div>

          {/* Summary snippet */}
          {item.summary && (
            <p className="line-clamp-2" style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.55, margin: '0 0 10px' }}>
              {item.summary}
            </p>
          )}

          {/* Stats */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {item.keyPoints?.length > 0 && (
              <span style={{
                padding: '2px 8px', borderRadius: '4px',
                fontSize: '11px', fontWeight: 500,
                border: '1px solid var(--border)',
                color: 'var(--text-subtle)',
              }}>
                {item.keyPoints.length} key points
              </span>
            )}
            {item.quiz?.length > 0 && (
              <span style={{
                padding: '2px 8px', borderRadius: '4px',
                fontSize: '11px', fontWeight: 500,
                border: '1px solid var(--border)',
                color: 'var(--text-subtle)',
              }}>
                {item.quiz.length} quiz questions
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
