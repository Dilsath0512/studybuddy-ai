/**
 * components/FlashcardsTab.js
 * AI Flashcards revision tool with Spaced Repetition (SM-2 inspired),
 * 4 rating choices (Again, Hard, Good, Easy), due-card review mode,
 * flip transitions, shuffle, and keyboard controls.
 */

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Layers,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import {
  calculateNextReview,
  getIntervalPreview,
  isCardDue,
} from '@/lib/spacedRepetition';

export { calculateNextReview, getIntervalPreview, isCardDue };

/**
 * Normalize incoming flashcards into cards with stable deterministic IDs and review objects
 */
function normalizeCards(flashcards = [], keyPoints = []) {
  if (Array.isArray(flashcards) && flashcards.length > 0) {
    const valid = flashcards.filter(
      (fc) => fc && typeof fc.question === 'string' && fc.question.trim() && typeof fc.answer === 'string' && fc.answer.trim()
    );
    if (valid.length > 0) {
      return valid.map((fc, idx) => ({
        id: fc.id || `fc_${idx}_${fc.question.slice(0, 15).replace(/\W/g, '')}`,
        question: fc.question.trim(),
        answer: fc.answer.trim(),
        topic: (typeof fc.topic === 'string' && fc.topic.trim()) ? fc.topic.trim() : undefined,
        review: fc.review || {
          reviewCount: 0,
          interval: 0,
          easeFactor: 2.5,
          lastRating: null,
          lastReviewedAt: null,
          nextReviewAt: null,
        },
      }));
    }
  }

  if (Array.isArray(keyPoints) && keyPoints.length > 0) {
    return keyPoints.slice(0, 15).map((kp, idx) => {
      const parts = kp.split(':');
      const q = parts.length > 1 ? `What is ${parts[0].trim()}?` : `Key Concept #${idx + 1}`;
      const a = parts.length > 1 ? parts.slice(1).join(':').trim() : kp.trim();
      const topic = parts.length > 1 ? parts[0].trim() : undefined;
      return {
        id: `kp_fc_${idx}_${q.slice(0, 15).replace(/\W/g, '')}`,
        question: q,
        answer: a,
        topic,
        review: {
          reviewCount: 0,
          interval: 0,
          easeFactor: 2.5,
          lastRating: null,
          lastReviewedAt: null,
          nextReviewAt: null,
        },
      };
    });
  }

  return [];
}

export default function FlashcardsTab({
  flashcards = [],
  keyPoints = [],
  summary = '',
  onUpdateFlashcards,
}) {
  // Initial normalization — always strictly unique cards
  const initialCards = useMemo(() => normalizeCards(flashcards, keyPoints), [flashcards, keyPoints]);

  const [cards, setCards] = useState(initialCards);
  const [activeCardIds, setActiveCardIds] = useState(() => initialCards.map((c) => c.id));
  const [mode, setMode] = useState('all'); // 'all' | 'due'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDueCompleted, setIsDueCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Stable session identifier based strictly on study document content / summary
  const sessionIdentifier = useMemo(() => {
    return (summary || '').slice(0, 60);
  }, [summary]);

  const prevSessionRef = useRef(sessionIdentifier);
  const currentCardIdRef = useRef(null);

  // Sync only if a completely different study document is loaded
  useEffect(() => {
    if (prevSessionRef.current !== sessionIdentifier) {
      // Completely new study session loaded
      setCards(initialCards);
      const newIds = initialCards.map((c) => c.id);
      setActiveCardIds(newIds);
      setCurrentIndex(0);
      setIsFlipped(false);
      setMode('all');
      setIsDueCompleted(false);
      currentCardIdRef.current = newIds[0] || null;
      prevSessionRef.current = sessionIdentifier;
    }
  }, [sessionIdentifier, initialCards]);

  // Compute number of unique cards currently due
  const dueCount = useMemo(() => {
    return cards.filter(isCardDue).length;
  }, [cards]);

  // Build active cards list strictly in activeCardIds order
  const activeCards = useMemo(() => {
    return activeCardIds
      .map((id) => cards.find((c) => c.id === id))
      .filter(Boolean);
  }, [activeCardIds, cards]);

  const totalInQueue = activeCards.length;
  const currentCard = activeCards[currentIndex] || activeCards[0];

  // Keep currentCardIdRef synchronized with the active card
  useEffect(() => {
    if (currentCard) {
      currentCardIdRef.current = currentCard.id;
    }
  }, [currentCard]);

  // Switch mode
  const handleSwitchMode = useCallback(
    (newMode) => {
      setMode(newMode);
      setIsFlipped(false);
      setCurrentIndex(0);
      setIsDueCompleted(false);

      if (newMode === 'due') {
        const due = cards.filter(isCardDue);
        const dueIds = due.map((c) => c.id);
        setActiveCardIds(dueIds);
        currentCardIdRef.current = dueIds[0] || null;
      } else {
        const baseIds = cards.map((c) => c.id);
        setActiveCardIds(baseIds);
        currentCardIdRef.current = baseIds[0] || null;
      }
    },
    [cards]
  );

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < totalInQueue - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => {
        const nextIdx = prev + 1;
        currentCardIdRef.current = activeCardIds[nextIdx] || null;
        return nextIdx;
      });
    }
  }, [currentIndex, totalInQueue, activeCardIds]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setCurrentIndex((prev) => {
        const prevIdx = prev - 1;
        currentCardIdRef.current = activeCardIds[prevIdx] || null;
        return prevIdx;
      });
    }
  }, [currentIndex, activeCardIds]);

  const handleShuffle = useCallback(() => {
    if (activeCardIds.length <= 1) return;
    const copy = [...activeCardIds];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setActiveCardIds(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
    currentCardIdRef.current = copy[0] || null;
  }, [activeCardIds]);

  // Rating handler (Again, Hard, Good, Easy)
  const handleRate = useCallback(
    (rating) => {
      if (!currentCard || isProcessing) return;
      setIsProcessing(true);

      const currentCardId = currentCard.id;
      const updatedReview = calculateNextReview(currentCard.review, rating);
      const updatedCard = { ...currentCard, review: updatedReview };

      // 1. Update local master cards list (strictly unique cards, never duplicated)
      const nextCards = cards.map((c) =>
        c.id === currentCardId ? updatedCard : c
      );
      setCards(nextCards);

      // 2. Queue navigation & progression
      if (mode === 'all') {
        // ALL CARDS MODE:
        // Move to the next unique card. Never duplicate cards or change deck length.
        const nextIdx = currentIndex + 1;
        if (nextIdx < activeCardIds.length) {
          setIsFlipped(false);
          setCurrentIndex(nextIdx);
          currentCardIdRef.current = activeCardIds[nextIdx] || null;
        } else {
          setIsFlipped(false);
        }
      } else {
        // REVIEW DUE MODE:
        if (rating === 'again') {
          // Re-insert the SAME card ID later in the active review-session queue
          const nextActiveIds = [...activeCardIds];
          const insertPos = Math.max(currentIndex + 4, nextActiveIds.length);
          nextActiveIds.splice(insertPos, 0, currentCardId);
          setActiveCardIds(nextActiveIds);

          const nextIdx = currentIndex + 1;
          setIsFlipped(false);
          setCurrentIndex(nextIdx);
          currentCardIdRef.current = nextActiveIds[nextIdx] || null;
        } else {
          // Hard, Good, Easy
          const nextIdx = currentIndex + 1;
          if (nextIdx < activeCardIds.length) {
            setIsFlipped(false);
            setCurrentIndex(nextIdx);
            currentCardIdRef.current = activeCardIds[nextIdx] || null;
          } else {
            setIsFlipped(false);
            setIsDueCompleted(true);
          }
        }
      }

      // 3. Asynchronously persist unique cards to parent/storage
      if (typeof onUpdateFlashcards === 'function') {
        try {
          onUpdateFlashcards(nextCards);
        } catch (_) {
          setErrorMsg("Couldn't save your review progress. Please try again.");
        }
      }

      // 4. Re-enable rating actions
      setTimeout(() => {
        setIsProcessing(false);
      }, 120);
    },
    [currentCard, isProcessing, cards, activeCardIds, currentIndex, mode, onUpdateFlashcards]
  );

  // Keyboard controls: Space = Flip, Arrows = Nav, 1/2/3/4 = Rate when flipped
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (isFlipped && !isProcessing) {
        if (e.key === '1') {
          e.preventDefault();
          handleRate('again');
        } else if (e.key === '2') {
          e.preventDefault();
          handleRate('hard');
        } else if (e.key === '3') {
          e.preventDefault();
          handleRate('good');
        } else if (e.key === '4') {
          e.preventDefault();
          handleRate('easy');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handlePrev, handleNext, isFlipped, isProcessing, handleRate]);

  if (cards.length === 0) {
    return (
      <div style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <HelpCircle size={32} style={{ margin: '0 auto 12px', opacity: 0.5, color: 'var(--accent)' }} />
        <p style={{ fontSize: '14px', margin: 0 }}>
          No useful flashcards could be generated from this material.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '780px', margin: '0 auto' }}>
      {/* ── Error Banner if any ── */}
      {errorMsg && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            marginBottom: '16px',
            borderRadius: '8px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#EF4444',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertCircle size={14} />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '14px' }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── Top Header Row with Spaced Repetition Mode Switcher ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
          paddingBottom: '14px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
              Flashcards
            </h2>
            {/* Always displays strictly the total unique flashcard count */}
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 9px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 107, 44, 0.1)',
                color: 'var(--accent)',
                border: '1px solid rgba(255, 107, 44, 0.25)',
              }}
            >
              {cards.length} cards
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            Review key concepts with spaced-repetition active recall.
          </p>
        </div>

        {/* Mode Toggle & Shuffle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Mode Pill Group */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '3px',
              borderRadius: '8px',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
            }}
          >
            <button
              onClick={() => handleSwitchMode('all')}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: mode === 'all' ? 'var(--surface)' : 'transparent',
                color: mode === 'all' ? 'var(--text)' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: mode === 'all' ? 600 : 500,
                cursor: 'pointer',
                boxShadow: mode === 'all' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              All Cards
            </button>

            <button
              onClick={() => handleSwitchMode('due')}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: mode === 'due' ? 'var(--surface)' : 'transparent',
                color: mode === 'due' ? 'var(--accent)' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: mode === 'due' ? 600 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: mode === 'due' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Clock size={12} color={mode === 'due' ? 'var(--accent)' : 'currentColor'} />
              <span>Review Due</span>
              {dueCount > 0 && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--accent)',
                    color: '#FFFFFF',
                  }}
                >
                  {dueCount}
                </span>
              )}
            </button>
          </div>

          {/* Shuffle Button */}
          <button
            onClick={handleShuffle}
            title="Shuffle card order"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'border-color 0.15s, color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-hover)';
              e.currentTarget.style.color = 'var(--text)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-muted)';
            }}
          >
            <Shuffle size={13} strokeWidth={2} />
            <span className="hide-on-mobile">Shuffle</span>
          </button>
        </div>
      </div>

      {/* ── Caught Up Screen if inside 'due' mode and 0 cards are due ── */}
      {mode === 'due' && (totalInQueue === 0 || isDueCompleted) ? (
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            <CheckCircle2 size={24} color="#10B981" />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
            You’re all caught up!
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px' }}>
            No flashcards are due for review right now.
          </p>
          <button
            onClick={() => handleSwitchMode('all')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--surface)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--surface-2)')}
          >
            <Layers size={14} color="var(--accent)" />
            Browse All Flashcards
          </button>
        </div>
      ) : (
        <>
          {/* ── Main Interactive Flashcard ── */}
          <div
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            aria-label={`Flashcard: ${isFlipped ? 'Answer' : 'Question'}. Click to flip.`}
            style={{
              minHeight: '160px',
              width: '100%',
              borderRadius: '16px',
              border: isFlipped ? '1px solid rgba(255, 107, 44, 0.4)' : '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              padding: '20px 22px',
              boxSizing: 'border-box',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease',
              boxShadow: isFlipped
                ? '0 8px 24px rgba(255, 107, 44, 0.08)'
                : '0 4px 16px rgba(0, 0, 0, 0.04)',
              position: 'relative',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = isFlipped ? 'rgba(255, 107, 44, 0.6)' : 'var(--border-hover)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = isFlipped ? 'rgba(255, 107, 44, 0.4)' : 'var(--border)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            {/* Top Status & Side Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                marginBottom: '12px',
              }}
            >
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  backgroundColor: isFlipped ? 'rgba(255, 107, 44, 0.12)' : 'var(--surface-2)',
                  color: isFlipped ? 'var(--accent)' : 'var(--text-muted)',
                  border: isFlipped ? '1px solid rgba(255, 107, 44, 0.3)' : '1px solid var(--border)',
                }}
              >
                {isFlipped ? 'Answer' : 'Question / Concept'}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {mode === 'due' && (
                  <span
                    style={{
                      fontSize: '11px',
                      color: 'var(--accent)',
                      fontWeight: 600,
                      backgroundColor: 'rgba(255, 107, 44, 0.08)',
                      padding: '2px 7px',
                      borderRadius: '4px',
                    }}
                  >
                    Due Review
                  </span>
                )}
                <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 500 }}>
                  {mode === 'due'
                    ? `${currentIndex + 1} / ${totalInQueue}`
                    : `${currentIndex + 1} / ${cards.length}`}
                </span>
              </div>
            </div>

            {/* Center Content Body */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '12px 6px',
                textAlign: 'center',
              }}
            >
              <p
                style={{
                  fontSize: 'clamp(15px, 2.2vw, 17px)',
                  fontWeight: isFlipped ? 500 : 600,
                  lineHeight: 1.65,
                  color: 'var(--text)',
                  margin: 0,
                  wordBreak: 'break-word',
                  maxWidth: '620px',
                }}
              >
                {isFlipped ? currentCard?.answer : currentCard?.question}
              </p>
            </div>

            {/* ── Bottom Section: Spaced Repetition Ratings on Answer Side OR Tap Hint on Question Side ── */}
            {isFlipped ? (
              <div
                style={{
                  marginTop: '14px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border)',
                  width: '100%',
                }}
                onClick={(e) => e.stopPropagation()} // Prevent card flip when clicking review buttons
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    How well did you remember?
                  </span>
                  <span className="hide-on-mobile" style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>
                    Keys: 1, 2, 3, 4
                  </span>
                </div>

                {/* 4 Spaced Repetition Buttons */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '8px',
                  }}
                  className="review-buttons-grid"
                >
                  {[
                    {
                      id: 'again',
                      label: 'Again',
                      time: getIntervalPreview(currentCard?.review, 'again'),
                      color: '#EF4444',
                      bg: 'rgba(239, 68, 68, 0.08)',
                      border: 'rgba(239, 68, 68, 0.3)',
                    },
                    {
                      id: 'hard',
                      label: 'Hard',
                      time: getIntervalPreview(currentCard?.review, 'hard'),
                      color: '#F59E0B',
                      bg: 'rgba(245, 158, 11, 0.08)',
                      border: 'rgba(245, 158, 11, 0.3)',
                    },
                    {
                      id: 'good',
                      label: 'Good',
                      time: getIntervalPreview(currentCard?.review, 'good'),
                      color: '#10B981',
                      bg: 'rgba(16, 185, 129, 0.08)',
                      border: 'rgba(16, 185, 129, 0.3)',
                    },
                    {
                      id: 'easy',
                      label: 'Easy',
                      time: getIntervalPreview(currentCard?.review, 'easy'),
                      color: '#3B82F6',
                      bg: 'rgba(59, 130, 246, 0.08)',
                      border: 'rgba(59, 130, 246, 0.3)',
                    },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      disabled={isProcessing}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRate(btn.id);
                      }}
                      title={`Rate as ${btn.label} (Next review in ${btn.time})`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '7px 4px',
                        borderRadius: '8px',
                        border: `1px solid ${btn.border}`,
                        backgroundColor: btn.bg,
                        color: btn.color,
                        cursor: isProcessing ? 'default' : 'pointer',
                        opacity: isProcessing ? 0.7 : 1,
                        transition: 'transform 0.15s ease, filter 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isProcessing) {
                          e.currentTarget.style.transform = 'translateY(-1px)';
                          e.currentTarget.style.filter = 'brightness(1.15)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.filter = 'brightness(1)';
                      }}
                    >
                      <span style={{ fontSize: '12px', fontWeight: 700 }}>{btn.label}</span>
                      <span style={{ fontSize: '10px', opacity: 0.8, marginTop: '2px', fontWeight: 500 }}>
                        {btn.time}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Sub-tap to flip back hint */}
                <div
                  onClick={handleFlip}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    marginTop: '10px',
                    fontSize: '11px',
                    color: 'var(--text-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <RotateCw size={11} color="var(--accent)" />
                  <span>Tap card to see question</span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border)',
                  color: 'var(--text-subtle)',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
              >
                <RotateCw size={12} strokeWidth={2} color="var(--text-subtle)" />
                <span>Tap to reveal answer</span>
                <span className="hide-on-mobile" style={{ fontSize: '11px', color: 'var(--text-subtle)', opacity: 0.7, marginLeft: '6px' }}>
                  (Space to flip)
                </span>
              </div>
            )}
          </div>

          {/* ── Bottom Controls Row (Previous | Card X of Y | Next) ── */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '20px',
              padding: '0 4px',
            }}
          >
            {/* Previous Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              disabled={currentIndex === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 18px',
                borderRadius: '9px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                color: currentIndex === 0 ? 'var(--text-subtle)' : 'var(--text)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                opacity: currentIndex === 0 ? 0.45 : 1,
                transition: 'border-color 0.15s, background-color 0.15s',
              }}
              onMouseEnter={(e) => {
                if (currentIndex > 0) {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (currentIndex > 0) {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }
              }}
            >
              <ChevronLeft size={16} strokeWidth={2} />
              Previous
            </button>

            {/* Card Counter Display */}
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>
                {mode === 'due'
                  ? `Review ${currentIndex + 1} of ${totalInQueue}`
                  : `Card ${currentIndex + 1} of ${cards.length}`}
              </span>
            </div>

            {/* Next Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              disabled={currentIndex === totalInQueue - 1}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 18px',
                borderRadius: '9px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                color: currentIndex === totalInQueue - 1 ? 'var(--text-subtle)' : 'var(--text)',
                fontSize: '13px',
                fontWeight: 600,
                cursor: currentIndex === totalInQueue - 1 ? 'not-allowed' : 'pointer',
                opacity: currentIndex === totalInQueue - 1 ? 0.45 : 1,
                transition: 'border-color 0.15s, background-color 0.15s',
              }}
              onMouseEnter={(e) => {
                if (currentIndex < totalInQueue - 1) {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (currentIndex < totalInQueue - 1) {
                  e.currentTarget.style.borderColor = 'var(--border)';
                }
              }}
            >
              Next
              <ChevronRight size={16} strokeWidth={2} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
