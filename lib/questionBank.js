/**
 * lib/questionBank.js
 * Master Question Bank Utilities
 * - Deduplication algorithms (normalized text, token overlap, option matching)
 * - Deterministic/stable question ID generation
 * - Intelligent question selection for Practice Mode and Exam Mode
 * - Retake question variation (avoiding immediately previous exam questions)
 */

import { cleanTopicLabel } from './focusAreas.js';

/**
 * Generate a deterministic or stable unique ID for a question based on its content.
 */
export function generateQuestionId(questionText, index = 0) {
  if (!questionText || typeof questionText !== 'string') {
    return `q_${index}_${Date.now().toString(36)}`;
  }
  // Create a simple deterministic 32-bit hash from the question text
  let hash = 0;
  const str = questionText.trim().toLowerCase();
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  const hexHash = Math.abs(hash).toString(16);
  return `q_${index}_${hexHash}`;
}

/**
 * Normalize question string for comparison (lowercase, alphanumeric tokens only).
 */
export function normalizeQuestionText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^(what\s+is|what\s+are|which\s+of\s+the\s+following|explain|how\s+does|how\s+do|define|why\s+is|why\s+are)\s+/i, '')
    .trim();
}

/**
 * Calculate token overlap and containment between two normalized strings.
 */
function tokenMetrics(str1, str2) {
  const words1 = new Set(str1.split(/\s+/).filter((w) => w.length > 2));
  const words2 = new Set(str2.split(/\s+/).filter((w) => w.length > 2));
  if (words1.size === 0 || words2.size === 0) return { jaccard: 0, containment: 0 };

  let intersection = 0;
  for (const w of words1) {
    if (words2.has(w)) intersection++;
  }
  const union = new Set([...words1, ...words2]).size;
  const jaccard = union === 0 ? 0 : intersection / union;
  const containment = intersection / Math.min(words1.size, words2.size);
  return { jaccard, containment };
}

/**
 * Determine if two questions are substantially equivalent / duplicate.
 */
export function isDuplicateQuestion(q1, q2) {
  if (!q1 || !q2) return false;
  if (!q1.question || !q2.question) return false;

  const raw1 = q1.question.trim().toLowerCase();
  const raw2 = q2.question.trim().toLowerCase();
  if (raw1 === raw2) return true;

  const norm1 = normalizeQuestionText(q1.question);
  const norm2 = normalizeQuestionText(q2.question);
  if (norm1 === norm2 && norm1.length > 0) return true;

  const ans1 = (q1.correctAnswer || '').trim().toLowerCase();
  const ans2 = (q2.correctAnswer || '').trim().toLowerCase();
  const ansMatch = ans1 && ans2 && (ans1 === ans2);

  const { jaccard, containment } = tokenMetrics(norm1, norm2);

  // If same answer and high concept overlap
  if (ansMatch && (jaccard >= 0.50 || containment >= 0.75)) {
    return true;
  }

  // High textual similarity even if answers differ slightly in formatting
  if (jaccard >= 0.80 || containment >= 0.90) {
    return true;
  }

  // Check if options are substantially the same (same set of 4 options testing same fact)
  if (Array.isArray(q1.options) && Array.isArray(q2.options) && q1.options.length >= 2 && q2.options.length >= 2) {
    const opts1 = new Set(q1.options.map((o) => (o || '').trim().toLowerCase()));
    const opts2 = new Set(q2.options.map((o) => (o || '').trim().toLowerCase()));
    let commonOpts = 0;
    for (const opt of opts1) {
      if (opts2.has(opt)) commonOpts++;
    }
    if (commonOpts >= 3 && (ansMatch || jaccard >= 0.40 || containment >= 0.60)) {
      return true;
    }
  }

  return false;
}

/**
 * Clean, assign stable IDs, and deduplicate a list of questions against existing questions.
 * Returns only valid, unique questions.
 */
export function deduplicateQuestions(newQuestions = [], existingQuestions = []) {
  const result = [];
  const allKnown = [...existingQuestions];

  for (let i = 0; i < newQuestions.length; i++) {
    const q = newQuestions[i];
    if (!q || typeof q.question !== 'string' || !q.question.trim()) continue;
    if (!Array.isArray(q.options) || q.options.length < 2) continue;
    if (typeof q.correctAnswer !== 'string' || !q.correctAnswer.trim()) continue;

    // Ensure clean options
    const cleanOptions = q.options.map((opt) => (opt || '').toString().trim()).filter(Boolean);
    let cleanAnswer = q.correctAnswer.trim();
    if (!cleanOptions.includes(cleanAnswer)) {
      // If exact match not found, check case-insensitive match
      const matchedIdx = cleanOptions.findIndex((opt) => opt.toLowerCase() === cleanAnswer.toLowerCase());
      if (matchedIdx !== -1) {
        cleanAnswer = cleanOptions[matchedIdx];
      } else {
        continue; // Skip malformed question
      }
    }

    const candidate = {
      ...q,
      question: q.question.trim(),
      options: cleanOptions,
      correctAnswer: cleanAnswer,
      explanation: (q.explanation || '').toString().trim(),
      topic: cleanTopicLabel(q.topic || ''),
      id: q.id || generateQuestionId(q.question, allKnown.length + result.length + 1),
    };

    // Check duplicate against allKnown (existing + already accepted in this batch)
    const isDup = allKnown.some((existing) => isDuplicateQuestion(candidate, existing));
    if (!isDup) {
      result.push(candidate);
      allKnown.push(candidate);
    }
  }

  return result;
}

/**
 * Clean and assign stable IDs to a question bank.
 */
export function sanitizeQuestionBank(questions = []) {
  if (!Array.isArray(questions)) return [];
  const seen = [];
  return deduplicateQuestions(questions, seen);
}

/**
 * Select questions for Practice Mode (default 5 questions).
 * If `excludeIds` are provided, prioritizes unused questions from the bank.
 */
export function selectPracticeQuestions(questionBank = [], count = 5, excludeIds = []) {
  if (!Array.isArray(questionBank) || questionBank.length === 0) return [];
  const targetCount = Math.min(count, questionBank.length);

  const excludeSet = new Set(excludeIds || []);
  const unused = questionBank.filter((q) => !excludeSet.has(q.id));

  if (unused.length >= targetCount) {
    return unused.slice(0, targetCount);
  }

  // If not enough unused questions, mix unused first and fill with others
  const used = questionBank.filter((q) => excludeSet.has(q.id));
  const combined = [...unused, ...used];
  return combined.slice(0, targetCount);
}

/**
 * Select questions for Exam Mode.
 * Prioritizes questions not used in the recent Practice session,
 * and avoids repeating the immediately previous Exam attempt where possible.
 */
export function selectExamQuestions(questionBank = [], count = 10, options = {}) {
  const {
    excludePracticeIds = [],
    previousExamIds = [],
    isShuffled = false,
  } = options;

  if (!Array.isArray(questionBank) || questionBank.length === 0) return [];
  const targetCount = Math.min(count || 10, questionBank.length);

  const practiceExcludeSet = new Set(excludePracticeIds || []);
  const previousExamSet = new Set(previousExamIds || []);

  // Priority 1: Questions neither in previous exam nor in recent practice
  const freshQuestions = questionBank.filter(
    (q) => !previousExamSet.has(q.id) && !practiceExcludeSet.has(q.id)
  );

  // Priority 2: Questions not in previous exam (even if used in practice)
  const notInPrevExam = questionBank.filter(
    (q) => !previousExamSet.has(q.id) && practiceExcludeSet.has(q.id)
  );

  // Priority 3: Questions from previous exam that were not in recent practice
  const prevExamNotPractice = questionBank.filter(
    (q) => previousExamSet.has(q.id) && !practiceExcludeSet.has(q.id)
  );

  // Priority 4: Remaining questions
  const remaining = questionBank.filter(
    (q) => previousExamSet.has(q.id) && practiceExcludeSet.has(q.id)
  );

  let pool = [
    ...freshQuestions,
    ...notInPrevExam,
    ...prevExamNotPractice,
    ...remaining,
  ];

  let selected = pool.slice(0, targetCount);

  if (isShuffled) {
    selected = [...selected].sort(() => Math.random() - 0.5);
  }

  return selected;
}
