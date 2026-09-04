/**
 * HistoryItem.js — Interactive history card allowing instant session reopening.
 */

'use client';

import { useRouter } from 'next/navigation';
import { FileText, Clock, Trash2, ArrowRight, BrainCircuit, ListChecks } from 'lucide-react';

export default function HistoryItem({ item, onDelete }) {
  const router = useRouter();

  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleOpenSession = (e) => {
    // Avoid triggering if clicking delete button
    if (e.target.closest('button[data-action="delete"]')) return;
    sessionStorage.setItem('studyResult', JSON.stringify(item));
    router.push('/study');
  };

  return (
    <div
      onClick={handleOpenSession}
      style={{
        padding: '16px 20px',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#FF6B2C';
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.06)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        {/* Document Icon */}
        <div
          style={{
            flexShrink: 0,
            width: '38px',
            height: '38px',
            borderRadius: '9px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FileText size={17} strokeWidth={1.8} color="#FF6B2C" />
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '4px' }}>
            <p
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                margin: 0,
              }}
            >
              {item.filename || 'Untitled document'}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                data-action="delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
                aria-label="Delete session"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  color: 'var(--text-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '4px',
                  transition: 'color 0.15s, background-color 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--danger)';
                  e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-subtle)';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Trash2 size={14} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Timestamp */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
            <Clock size={11} strokeWidth={1.75} color="var(--text-subtle)" />
            <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>{formattedDate}</span>
          </div>

          {/* Summary snippet */}
          {item.summary && (
            <p
              className="line-clamp-2"
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                lineHeight: 1.55,
                margin: '0 0 10px',
              }}
            >
              {item.summary}
            </p>
          )}

          {/* Stats & Quick Open CTA */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {item.keyPoints?.length > 0 && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    fontSize: '10px',
                    fontWeight: 600,
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <ListChecks size={11} color="#FF6B2C" />
                  {item.keyPoints.length} Key Points
                </span>
              )}
              {item.quiz?.length > 0 && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    fontSize: '10px',
                    fontWeight: 600,
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <BrainCircuit size={11} color="#6366F1" />
                  {item.quiz.length} Quiz Questions
                </span>
              )}
            </div>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#FF6B2C',
              }}
            >
              Open & Study <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
