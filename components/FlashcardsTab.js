/**
 * components/FlashcardsTab.js
 * Student-focused Flashcards revision tool with flip transitions, shuffle, and keyboard navigation.
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Layers,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  HelpCircle,
} from 'lucide-react';

export default function FlashcardsTab({ flashcards = [], keyPoints = [], summary = '' }) {
  // Derive default list from provided flashcards or fallback to keyPoints
  const defaultCards = useMemo(() => {
    if (Array.isArray(flashcards) && flashcards.length > 0) {
      const filtered = flashcards.filter((fc) => fc && typeof fc.question === 'string' && typeof fc.answer === 'string' && fc.question.trim() && fc.answer.trim());
      if (filtered.length > 0) return filtered;
    }
    if (Array.isArray(keyPoints) && keyPoints.length > 0) {
      return keyPoints.slice(0, 15).map((kp, idx) => {
        const parts = kp.split(':');
        if (parts.length > 1) {
          return {
            question: `What is ${parts[0].trim()}?`,
            answer: parts.slice(1).join(':').trim(),
          };
        }
        return {
          question: `Key Concept #${idx + 1}`,
          answer: kp.trim(),
        };
      });
    }
    return [];
  }, [flashcards, keyPoints]);

  const [shuffledCards, setShuffledCards] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Active cards to render
  const cards = shuffledCards || defaultCards;
  const totalCards = cards.length;
  const currentCard = cards[currentIndex] || cards[0];

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < totalCards - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalCards]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleShuffle = useCallback(() => {
    if (defaultCards.length <= 1) return;
    const copy = [...defaultCards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffledCards(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [defaultCards]);

  // Keyboard navigation support: Space = flip, ArrowLeft = prev, ArrowRight = next
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Do not trigger if typing inside an input, textarea, or contentEditable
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
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handlePrev, handleNext]);

  if (totalCards === 0) {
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
      {/* ── Top Header Row ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '14px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
              Flashcards
            </h2>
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
              {totalCards} cards
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            Review the most important ideas from this study material.
          </p>
        </div>

        {/* Shuffle Button */}
        <button
          onClick={handleShuffle}
          title="Shuffle viewing order"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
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
          Shuffle
        </button>
      </div>

      {/* ── Main Interactive Flashcard ── */}
      <div
        onClick={handleFlip}
        role="button"
        tabIndex={0}
        aria-label={`Flashcard: ${isFlipped ? 'Answer' : 'Question'}. Click to flip.`}
        style={{
          minHeight: '260px',
          width: '100%',
          borderRadius: '16px',
          border: isFlipped ? '1px solid rgba(255, 107, 44, 0.4)' : '1px solid var(--border)',
          backgroundColor: 'var(--surface)',
          padding: '28px 24px',
          boxSizing: 'border-box',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transition: 'all 0.2s ease',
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '16px' }}>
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

          <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 500 }}>
            {currentIndex + 1} / {totalCards}
          </span>
        </div>

        {/* Center Content Body */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px 8px',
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

        {/* Bottom Tap Hint & Accessibility Action */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid var(--border)',
            color: 'var(--text-subtle)',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <RotateCw size={12} strokeWidth={2} color={isFlipped ? 'var(--accent)' : 'var(--text-subtle)'} />
          <span>{isFlipped ? 'Tap to see question' : 'Tap to reveal answer'}</span>
          <span className="hide-on-mobile" style={{ fontSize: '11px', color: 'var(--text-subtle)', opacity: 0.7, marginLeft: '6px' }}>
            (Space to flip)
          </span>
        </div>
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
            Card {currentIndex + 1} of {totalCards}
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          disabled={currentIndex === totalCards - 1}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 18px',
            borderRadius: '9px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            color: currentIndex === totalCards - 1 ? 'var(--text-subtle)' : 'var(--text)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: currentIndex === totalCards - 1 ? 'not-allowed' : 'pointer',
            opacity: currentIndex === totalCards - 1 ? 0.45 : 1,
            transition: 'border-color 0.15s, background-color 0.15s',
          }}
          onMouseEnter={(e) => {
            if (currentIndex < totalCards - 1) {
              e.currentTarget.style.borderColor = 'var(--border-hover)';
            }
          }}
          onMouseLeave={(e) => {
            if (currentIndex < totalCards - 1) {
              e.currentTarget.style.borderColor = 'var(--border)';
            }
          }}
        >
          Next
          <ChevronRight size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
