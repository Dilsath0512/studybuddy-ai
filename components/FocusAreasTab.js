/**
 * components/FocusAreasTab.js
 * Feature 4 — Weak Topics Tracker ("Focus Areas")
 * Deterministically aggregates real student performance from Quiz answers
 * and Flashcard spaced-repetition ratings to identify weak topics.
 */

'use client';

import { useState, useMemo } from 'react';
import {
  Target,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  BrainCircuit,
  Layers,
  RotateCw,
  ChevronRight,
  ArrowRight,
  Sparkles,
  X,
  BookOpen
} from 'lucide-react';
import { calculateNextReview, getIntervalPreview } from '@/lib/spacedRepetition';
import { cleanTopicLabel, normalizeTopicKey, evaluateTopicPerformance } from '@/lib/focusAreas';

export { cleanTopicLabel, normalizeTopicKey, evaluateTopicPerformance };

export default function FocusAreasTab({
  sessionData,
  onNavigateTab,
  onUpdateFlashcards,
  onRecordQuizAttempt,
}) {
  const [practiceTopic, setPracticeTopic] = useState(null);

  // Extract all unique topics and map their cards & quiz items
  const { topicsList, totalSessionInteractions } = useMemo(() => {
    const rawFlashcards = sessionData?.flashcards || [];
    const rawQuiz = sessionData?.quiz || [];
    const quizAttempts = sessionData?.quizAttempts || [];
    const keyPoints = sessionData?.keyPoints || [];

    const topicMap = new Map();

    const getOrCreateTopic = (rawLabel) => {
      const trimmed = (rawLabel || '').trim();
      if (!trimmed) return null;
      // Skip invalid / generic topic names
      if (/^(question|flashcard|chapter|topic)\s*\d*$/i.test(trimmed)) return null;

      const cleanLabel = cleanTopicLabel(trimmed);
      if (!cleanLabel) return null;

      const key = normalizeTopicKey(trimmed);
      if (!key) return null;

      if (!topicMap.has(key)) {
        topicMap.set(key, {
          key,
          label: cleanLabel,
          flashcards: [],
          quizQuestions: [],
          attempts: [],
        });
      } else {
        const existing = topicMap.get(key);
        if (cleanLabel.length < existing.label.length && cleanLabel.length >= 3) {
          existing.label = cleanLabel;
        }
      }
      return topicMap.get(key);
    };

    // 1. Group Flashcards by topic
    rawFlashcards.forEach((fc, idx) => {
      let topicName = fc.topic;
      if (!topicName && Array.isArray(keyPoints) && keyPoints[idx]) {
        const parts = keyPoints[idx].split(':');
        if (parts.length > 1) topicName = parts[0].trim();
      }
      const item = getOrCreateTopic(topicName);
      if (item) {
        item.flashcards.push({
          ...fc,
          id: fc.id || `fc_${idx}`,
        });
      }
    });

    // 2. Group Quiz Questions by topic
    rawQuiz.forEach((q, idx) => {
      let topicName = q.topic;
      if (!topicName && Array.isArray(keyPoints) && keyPoints[idx % keyPoints.length]) {
        const parts = keyPoints[idx % keyPoints.length].split(':');
        if (parts.length > 1) topicName = parts[0].trim();
      }
      const item = getOrCreateTopic(topicName);
      if (item) {
        item.quizQuestions.push({
          ...q,
          index: idx,
        });
      }
    });

    // 3. Attach Quiz Attempts
    quizAttempts.forEach((att) => {
      let topicName = att.topic;
      if (!topicName && att.questionIndex !== undefined && rawQuiz[att.questionIndex]) {
        topicName = rawQuiz[att.questionIndex].topic;
      }
      const item = getOrCreateTopic(topicName);
      if (item) {
        item.attempts.push(att);
      }
    });

    // 4. Compute performance for each topic
    let globalInteractions = 0;
    const computedTopics = [];

    topicMap.forEach((entry) => {
      const perf = evaluateTopicPerformance(entry.flashcards, entry.attempts);
      globalInteractions += perf.totalInteractions;

      computedTopics.push({
        ...entry,
        ...perf,
      });
    });

    // Sort topics: Needs Review first (highest weakness score), then Developing, then Strong, then unstudied
    const statusWeight = {
      needs_review: 3,
      developing: 2,
      strong: 1,
      unstudied: 0,
    };

    computedTopics.sort((a, b) => {
      if (statusWeight[a.status] !== statusWeight[b.status]) {
        return statusWeight[b.status] - statusWeight[a.status];
      }
      return b.score - a.score;
    });

    return {
      topicsList: computedTopics,
      totalSessionInteractions: globalInteractions,
    };
  }, [sessionData]);

  // Priority weak topics for the top banner (top 2-4 topics in Needs Review or Developing)
  const priorityTopics = useMemo(() => {
    return topicsList
      .filter((t) => t.status === 'needs_review' || (t.status === 'developing' && t.negativeSignals > 0))
      .slice(0, 4);
  }, [topicsList]);

  // Grouped topics for clean display
  const needsReviewTopics = useMemo(() => topicsList.filter((t) => t.status === 'needs_review'), [topicsList]);
  const developingTopics  = useMemo(() => topicsList.filter((t) => t.status === 'developing'), [topicsList]);
  const strongTopics      = useMemo(() => topicsList.filter((t) => t.status === 'strong'), [topicsList]);

  // ── No Data State ──
  if (totalSessionInteractions === 0 || topicsList.length === 0) {
    return (
      <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '780px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '22px', borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
              Focus Areas
            </h2>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              Performance Tracker
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            See which topics need more attention based on your quiz and flashcard performance.
          </p>
        </div>

        {/* Empty State Box */}
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            borderRadius: '14px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 107, 44, 0.1)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            <Target size={22} color="var(--accent)" strokeWidth={2} />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>
            Not enough study activity yet
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 auto 24px', maxWidth: '440px', lineHeight: 1.5 }}>
            Complete some quiz questions or review flashcards and StudyBuddy will identify which topics need more attention.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigateTab?.('quiz')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'var(--accent)',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(255, 107, 44, 0.25)',
              }}
            >
              <BrainCircuit size={15} />
              Practice Quiz
            </button>
            <button
              onClick={() => onNavigateTab?.('flashcards')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 18px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface-2)',
                color: 'var(--text)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <Layers size={15} color="var(--accent)" />
              Review Flashcards
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '780px', margin: '0 auto' }}>
      {/* ── Header ── */}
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
              Focus Areas
            </h2>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 107, 44, 0.1)',
                color: 'var(--accent)',
                border: '1px solid rgba(255, 107, 44, 0.25)',
              }}
            >
              {topicsList.filter(t => t.totalInteractions > 0).length} active topics
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            See which topics need more attention based on your quiz and flashcard performance.
          </p>
        </div>
      </div>

      {/* ── Priority Top Banner: "Focus on these next" ── */}
      {priorityTopics.length > 0 && (
        <div
          style={{
            padding: '16px 18px',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            backgroundColor: 'rgba(239, 68, 68, 0.04)',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertTriangle size={15} color="var(--danger)" />
            <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--danger)' }}>
              Focus on these next
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {priorityTopics.map((topic) => (
              <button
                key={topic.key}
                onClick={() => setPracticeTopic(topic)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--danger)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)')}
              >
                <span>{topic.label}</span>
                <ChevronRight size={13} color="var(--danger)" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Topic Groups ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* 1. Needs Review */}
        {needsReviewTopics.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--danger)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                }}
              >
                Needs Review
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                {needsReviewTopics.length} {needsReviewTopics.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {needsReviewTopics.map((topic) => (
                <TopicCard
                  key={topic.key}
                  topic={topic}
                  statusType="needs_review"
                  onPractice={() => setPracticeTopic(topic)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 2. Developing */}
        {developingTopics.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#F59E0B',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                }}
              >
                Developing
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                {developingTopics.length} {developingTopics.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {developingTopics.map((topic) => (
                <TopicCard
                  key={topic.key}
                  topic={topic}
                  statusType="developing"
                  onPractice={() => setPracticeTopic(topic)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 3. Strong */}
        {strongTopics.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--success)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                }}
              >
                Strong
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                {strongTopics.length} {strongTopics.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {strongTopics.map((topic) => (
                <TopicCard
                  key={topic.key}
                  topic={topic}
                  statusType="strong"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Targeted Practice Modal ── */}
      {practiceTopic && (
        <PracticeModal
          topic={practiceTopic}
          allFlashcards={sessionData?.flashcards || []}
          onClose={() => setPracticeTopic(null)}
          onUpdateFlashcards={onUpdateFlashcards}
          onRecordQuizAttempt={onRecordQuizAttempt}
        />
      )}
    </div>
  );
}

/**
 * Individual Topic Item Card
 */
function TopicCard({ topic, statusType, onPractice }) {
  const isActionable = statusType === 'needs_review' || statusType === 'developing';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 16px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        gap: '14px',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ minWidth: 0, flex: 1 }}>
        <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', margin: '0 0 4px' }}>
          {topic.label}
        </h4>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
          {topic.evidenceSummary}
        </p>
      </div>

      {isActionable && onPractice && (
        <button
          onClick={onPractice}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '7px 14px',
            borderRadius: '6px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface-2)',
            color: 'var(--text)',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--accent)';
            e.currentTarget.style.color = '#FFFFFF';
            e.currentTarget.style.borderColor = 'var(--accent)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--surface-2)';
            e.currentTarget.style.color = 'var(--text)';
            e.currentTarget.style.borderColor = 'var(--border)';
          }}
        >
          <span>Practice</span>
          <ArrowRight size={13} />
        </button>
      )}

      {statusType === 'strong' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--success)' }}>
          <CheckCircle2 size={16} />
        </div>
      )}
    </div>
  );
}

/**
 * Targeted Practice Modal
 * Reuses EXISTING quiz questions and flashcards belonging strictly to this topic.
 * Does NOT call Gemini.
 * Does NOT duplicate flashcards in the main deck.
 */
function PracticeModal({
  topic,
  allFlashcards = [],
  onClose,
  onUpdateFlashcards,
  onRecordQuizAttempt,
}) {
  const [practiceTab, setPracticeTab] = useState(() => {
    return topic.flashcards.length > 0 ? 'flashcards' : 'quiz';
  });

  // Flashcards state for targeted practice
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const currentCard = topic.flashcards[cardIndex];

  // Quiz state for targeted practice
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const currentQuiz = topic.quizQuestions[quizIndex];

  const handleRateFlashcard = (rating) => {
    if (!currentCard) return;

    // Update the review object using Spaced Repetition SM-2 logic
    const updatedReview = calculateNextReview(currentCard.review, rating);
    const updatedCard = { ...currentCard, review: updatedReview };

    // Update in parent master deck without changing length or duplicating
    if (typeof onUpdateFlashcards === 'function') {
      const nextAllCards = allFlashcards.map((c) =>
        c.id === currentCard.id ? updatedCard : c
      );
      onUpdateFlashcards(nextAllCards);
    }

    // Move to next card in this topic
    if (cardIndex < topic.flashcards.length - 1) {
      setIsFlipped(false);
      setCardIndex((prev) => prev + 1);
    } else {
      setIsFlipped(false);
    }
  };

  const handleSelectQuiz = (option) => {
    if (selectedAnswer !== null || !currentQuiz) return;
    setSelectedAnswer(option);

    const isCorrect = option === currentQuiz.correctAnswer;
    if (typeof onRecordQuizAttempt === 'function') {
      onRecordQuizAttempt({
        questionIndex: currentQuiz.index,
        question: currentQuiz.question,
        topic: topic.label,
        selectedOption: option,
        isCorrect,
        timestamp: Date.now(),
      });
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex < topic.quizQuestions.length - 1) {
      setSelectedAnswer(null);
      setQuizIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '620px',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--accent)' }}>
              Targeted Practice
            </span>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: '2px 0 0' }}>
              {topic.label}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '6px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Type Tabs if both exist */}
        {topic.flashcards.length > 0 && topic.quizQuestions.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setPracticeTab('flashcards')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: practiceTab === 'flashcards' ? 'var(--surface-2)' : 'transparent',
                color: practiceTab === 'flashcards' ? 'var(--text)' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: practiceTab === 'flashcards' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Layers size={14} color={practiceTab === 'flashcards' ? 'var(--accent)' : 'currentColor'} />
              Flashcards ({topic.flashcards.length})
            </button>
            <button
              onClick={() => setPracticeTab('quiz')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: practiceTab === 'quiz' ? 'var(--surface-2)' : 'transparent',
                color: practiceTab === 'quiz' ? 'var(--text)' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: practiceTab === 'quiz' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <BrainCircuit size={14} color={practiceTab === 'quiz' ? 'var(--accent)' : 'currentColor'} />
              Quiz Questions ({topic.quizQuestions.length})
            </button>
          </div>
        )}

        {/* ── Flashcard Practice Mode ── */}
        {practiceTab === 'flashcards' && topic.flashcards.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                Card {cardIndex + 1} of {topic.flashcards.length}
              </span>
            </div>

            {/* Flashcard Box */}
            <div
              onClick={() => setIsFlipped((prev) => !prev)}
              style={{
                minHeight: '140px',
                borderRadius: '12px',
                border: isFlipped ? '1px solid rgba(255, 107, 44, 0.4)' : '1px solid var(--border)',
                backgroundColor: 'var(--bg)',
                padding: '18px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                textAlign: 'center',
                marginBottom: '14px',
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: isFlipped ? 'var(--accent)' : 'var(--text-subtle)', marginBottom: '8px' }}>
                {isFlipped ? 'Answer' : 'Question (Click to flip)'}
              </span>
              <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', margin: 0, lineHeight: 1.5 }}>
                {isFlipped ? currentCard?.answer : currentCard?.question}
              </p>
            </div>

            {/* Rating Buttons */}
            {isFlipped && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px' }}>
                {[
                  { id: 'again', label: 'Again', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.1)' },
                  { id: 'hard',  label: 'Hard',  color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)' },
                  { id: 'good',  label: 'Good',  color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' },
                  { id: 'easy',  label: 'Easy',  color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)' },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => handleRateFlashcard(btn.id)}
                    style={{
                      padding: '8px 4px',
                      borderRadius: '6px',
                      border: `1px solid ${btn.color}40`,
                      backgroundColor: btn.bg,
                      color: btn.color,
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Quiz Practice Mode ── */}
        {practiceTab === 'quiz' && topic.quizQuestions.length > 0 && currentQuiz && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                Question {quizIndex + 1} of {topic.quizQuestions.length}
              </span>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', backgroundColor: 'var(--bg)', border: '1px solid var(--border)', marginBottom: '12px' }}>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', margin: 0, lineHeight: 1.5 }}>
                {currentQuiz.question}
              </p>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
              {currentQuiz.options.map((opt, i) => {
                const isSelected = selectedAnswer === opt;
                const isCorrect = opt === currentQuiz.correctAnswer;
                const answered = selectedAnswer !== null;

                let border = 'var(--border)';
                let bg = 'var(--surface-2)';
                let color = 'var(--text-muted)';

                if (answered) {
                  if (isCorrect) {
                    border = 'rgba(16,185,129,0.4)';
                    bg = 'rgba(16,185,129,0.08)';
                    color = '#A7F3D0';
                  } else if (isSelected) {
                    border = 'rgba(239,68,68,0.4)';
                    bg = 'rgba(239,68,68,0.08)';
                    color = '#FCA5A5';
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelectQuiz(opt)}
                    disabled={answered}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${border}`,
                      backgroundColor: bg,
                      color,
                      textAlign: 'left',
                      fontSize: '12px',
                      cursor: answered ? 'default' : 'pointer',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && quizIndex < topic.quizQuestions.length - 1 && (
              <button
                onClick={handleNextQuiz}
                style={{
                  width: '100%',
                  padding: '9px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Next Question
              </button>
            )}
          </div>
        )}

        {/* Done Button */}
        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface-2)',
            color: 'var(--text)',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            marginTop: '10px',
          }}
        >
          Done Practicing
        </button>
      </div>
    </div>
  );
}
