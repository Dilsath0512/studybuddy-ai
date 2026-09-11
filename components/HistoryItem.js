/**
 * HistoryItem.js — Interactive history card allowing instant session reopening.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Clock, Trash2, ArrowRight, BrainCircuit, ListChecks, Layers } from 'lucide-react';
import { setActiveSessionId } from '@/lib/userStorage';

export default function HistoryItem({ item, onDelete }) {
  const router = useRouter();

  const [showConfirm, setShowConfirm] = useState(false);

  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleOpenSession = (e) => {
    // Avoid triggering if clicking delete button or in confirmation
    if (e.target.closest('button[data-action="delete"]') || showConfirm) return;
    try {
      setActiveSessionId(null, item.id);
      sessionStorage.setItem('studyResult', JSON.stringify(item));
      router.push('/study');
    } catch (_) {
      router.push('/study');
    }
  };

  const handleConfirmDelete = (e) => {
    e.stopPropagation();
    onDelete(item.id);
    setShowConfirm(false);
  };

  const handleCancelDelete = (e) => {
    e.stopPropagation();
    setShowConfirm(false);
  };

  return (
    <div
      onClick={handleOpenSession}
      style={{
        padding: '16px 18px',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-hover)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        {/* Document Icon */}
        <div
          style={{
            flexShrink: 0,
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FileText size={16} strokeWidth={1.8} color="var(--accent)" />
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
              {showConfirm ? (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '2px 6px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontSize: '11px', color: 'var(--danger)', fontWeight: 600 }}>Delete?</span>
                  <button
                    onClick={handleConfirmDelete}
                    style={{
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: 'var(--danger)',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Yes
                  </button>
                  <button
                    onClick={handleCancelDelete}
                    style={{
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text-muted)',
                      fontSize: '10px',
                      cursor: 'pointer',
                    }}
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  data-action="delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowConfirm(true);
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
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-subtle)';
                  }}
                >
                  <Trash2 size={13} strokeWidth={1.75} />
                </button>
              )}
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
              {item.flashcards?.length > 0 && (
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
                  <Layers size={11} color="#10B981" />
                  {item.flashcards.length} Flashcards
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
