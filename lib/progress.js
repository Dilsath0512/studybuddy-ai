/**
 * lib/progress.js
 * Progress Dashboard Data Aggregation Engine
 * Deterministic, read-only analytics derived strictly from real persisted StudyBuddy data.
 * Zero Gemini calls, zero fake numbers, zero gamification.
 */

import { cleanTopicLabel, normalizeTopicKey, evaluateTopicPerformance } from './focusAreas.js';

/**
 * Extract and aggregate comprehensive progress metrics across all saved study sessions.
 *
 * @param {Array<object>} sessions - Array of study sessions loaded from storage/history
 * @returns {object} Aggregated metrics, session summaries, recent activity, and focus areas
 */
export function calculateProgressData(sessions = []) {
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return {
      isEmpty: true,
      hasSessionsOnly: false,
      totalSessions: 0,
      totalQuestionsAnswered: 0,
      overallAccuracy: null,
      practiceAccuracy: null,
      examAccuracy: null,
      totalFlashcardsReviewed: 0,
      dueFlashcardsCount: 0,
      practiceAnsweredCount: 0,
      practiceCorrectCount: 0,
      examAnsweredCount: 0,
      examCorrectCount: 0,
      priorityFocusAreas: [],
      strongTopics: [],
      recentActivity: [],
      recentExams: [],
      sessionSummaries: [],
      dailyActivity: [],
      nextActions: [],
    };
  }

  let totalPracticeAnswered = 0;
  let totalPracticeCorrect = 0;

  let totalExamAnswered = 0;
  let totalExamCorrect = 0;

  let totalFlashcardRatings = 0;
  let totalDueFlashcards = 0;

  const allEvents = [];
  const topicMap = new Map();
  const sessionSummaries = [];
  const recentExams = [];

  // Track 7-day activity bucket
  const now = new Date();
  const last7DaysMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    last7DaysMap[key] = { date: key, label: dayLabel, count: 0 };
  }

  const recordDayActivity = (timestamp) => {
    if (!timestamp) return;
    try {
      const dateStr = new Date(timestamp).toISOString().split('T')[0];
      if (last7DaysMap[dateStr]) {
        last7DaysMap[dateStr].count += 1;
      }
    } catch (_) {}
  };

  // Helper for topic aggregation across sessions
  const getOrCreateTopic = (rawLabel, session) => {
    const trimmed = (rawLabel || '').trim();
    if (!trimmed) return null;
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
        sessionRef: session,
      });
    } else {
      const existing = topicMap.get(key);
      if (cleanLabel.length < existing.label.length && cleanLabel.length >= 3) {
        existing.label = cleanLabel;
      }
    }
    return topicMap.get(key);
  };

  // Process each study session
  sessions.forEach((session, sIdx) => {
    if (!session) return;
    const sessionDate = session.date || session.timestamp || (now.getTime() - sIdx * 86400000);
    recordDayActivity(sessionDate);

    // Record session creation event
    allEvents.push({
      type: 'session_created',
      title: 'Created study session',
      subject: session.filename || 'Study Material',
      timestamp: sessionDate,
      session,
    });

    let sessionPracticeAnswered = 0;
    let sessionPracticeCorrect = 0;
    let sessionExamAnswered = 0;
    let sessionExamCorrect = 0;
    let sessionFlashcardReviews = 0;
    let sessionDueCards = 0;

    // 1. Process Flashcards
    const flashcards = Array.isArray(session.flashcards) ? session.flashcards : [];
    let latestCardReviewTime = null;

    flashcards.forEach((fc, fcIdx) => {
      let topicName = fc.topic;
      if (!topicName && Array.isArray(session.keyPoints) && session.keyPoints[fcIdx]) {
        const parts = session.keyPoints[fcIdx].split(':');
        if (parts.length > 1) topicName = parts[0].trim();
      }

      const item = getOrCreateTopic(topicName, session);
      if (item) {
        item.flashcards.push({ ...fc, id: fc.id || `fc_${sIdx}_${fcIdx}` });
      }

      // Check review count derived strictly from rating actions
      let reviewCount = 0;
      if (fc.review && typeof fc.review.reviewCount === 'number') {
        reviewCount = fc.review.reviewCount;
        if (fc.review.lastReviewedAt) {
          recordDayActivity(fc.review.lastReviewedAt);
          const tVal = new Date(fc.review.lastReviewedAt).getTime();
          if (!latestCardReviewTime || tVal > new Date(latestCardReviewTime).getTime()) {
            latestCardReviewTime = fc.review.lastReviewedAt;
          }
        }
      } else if (typeof fc.reviewCount === 'number') {
        reviewCount = fc.reviewCount;
        if (fc.lastReviewedAt || fc.lastReviewed) {
          const t = fc.lastReviewedAt || fc.lastReviewed;
          recordDayActivity(t);
          const tVal = new Date(t).getTime();
          if (!latestCardReviewTime || tVal > new Date(latestCardReviewTime).getTime()) {
            latestCardReviewTime = t;
          }
        }
      } else if (Array.isArray(fc.reviewHistory) && fc.reviewHistory.length > 0) {
        reviewCount = fc.reviewHistory.length;
        fc.reviewHistory.forEach((rh) => {
          if (rh.timestamp) {
            recordDayActivity(rh.timestamp);
            const tVal = new Date(rh.timestamp).getTime();
            if (!latestCardReviewTime || tVal > new Date(latestCardReviewTime).getTime()) {
              latestCardReviewTime = rh.timestamp;
            }
          }
        });
      } else if (fc.repetitions > 0 || fc.lastReviewed) {
        reviewCount = fc.repetitions || 1;
        if (fc.lastReviewed) {
          recordDayActivity(fc.lastReviewed);
          const tVal = new Date(fc.lastReviewed).getTime();
          if (!latestCardReviewTime || tVal > new Date(latestCardReviewTime).getTime()) {
            latestCardReviewTime = fc.lastReviewed;
          }
        }
      }

      sessionFlashcardReviews += reviewCount;
      totalFlashcardRatings += reviewCount;

      // Check due status
      const nextReview = fc.review?.nextReviewAt || fc.nextReviewAt || fc.nextReview;
      if (nextReview) {
        const isDue = new Date(nextReview).getTime() <= Date.now();
        if (isDue) {
          sessionDueCards++;
          totalDueFlashcards++;
        }
      }
    });

    if (sessionFlashcardReviews > 0) {
      allEvents.push({
        type: 'flashcards_reviewed',
        title: `Reviewed ${sessionFlashcardReviews} flashcard${sessionFlashcardReviews > 1 ? 's' : ''}`,
        subject: session.filename || 'Study Material',
        timestamp: latestCardReviewTime || session.lastReviewed || sessionDate,
        session,
      });
    }

    // 2. Process Quiz Practice Attempts
    const quizAttempts = Array.isArray(session.quizAttempts) ? session.quizAttempts : [];
    quizAttempts.forEach((att) => {
      if (att && att.selectedOption) {
        sessionPracticeAnswered++;
        totalPracticeAnswered++;
        if (att.isCorrect) {
          sessionPracticeCorrect++;
          totalPracticeCorrect++;
        }
        if (att.timestamp) {
          recordDayActivity(att.timestamp);
        }

        const topic = getOrCreateTopic(att.topic, session);
        if (topic) {
          topic.attempts.push(att);
        }
      }
    });

    if (sessionPracticeAnswered > 0) {
      allEvents.push({
        type: 'quiz_practice',
        title: `Quiz practice — ${sessionPracticeCorrect}/${sessionPracticeAnswered} correct`,
        subject: session.filename || 'Study Material',
        timestamp: quizAttempts[quizAttempts.length - 1]?.timestamp || sessionDate,
        session,
      });
    }

    // 3. Process Completed Exam Attempts
    const completedExam = session.latestCompletedExam;
    if (completedExam && completedExam.status === 'submitted' && Array.isArray(completedExam.examQuestions)) {
      const examAns = completedExam.answers || {};
      let examCorrect = 0;
      let examAnswered = 0;

      completedExam.examQuestions.forEach((q) => {
        const studentAns = examAns[q.id];
        if (studentAns !== undefined) {
          examAnswered++;
          const isCorrect = studentAns === q.correctAnswer;
          if (isCorrect) examCorrect++;
        }
      });

      sessionExamAnswered = examAnswered;
      sessionExamCorrect = examCorrect;
      totalExamAnswered += examAnswered;
      totalExamCorrect += examCorrect;

      const examTimestamp = completedExam.completedAt || completedExam.examStartedAt || sessionDate;
      recordDayActivity(examTimestamp);

      const totalExamQuestions = completedExam.examQuestions.length;
      const examPct = totalExamQuestions > 0 ? Math.round((examCorrect / totalExamQuestions) * 100) : 0;

      allEvents.push({
        type: 'exam_completed',
        title: `Completed exam — ${examCorrect}/${totalExamQuestions} (${examPct}%)`,
        subject: session.filename || 'Study Material',
        timestamp: examTimestamp,
        session,
        examData: completedExam,
      });

      recentExams.push({
        session,
        filename: session.filename || 'Study Material',
        score: examCorrect,
        total: totalExamQuestions,
        answered: examAnswered,
        percentage: examPct,
        timestamp: examTimestamp,
        completedExam,
      });
    }

    // 4. Summarize Session
    const sessionTotalAnswered = sessionPracticeAnswered + sessionExamAnswered;
    const sessionTotalCorrect = sessionPracticeCorrect + sessionExamCorrect;
    const sessionAccuracy = sessionTotalAnswered > 0
      ? Math.round((sessionTotalCorrect / sessionTotalAnswered) * 100)
      : null;

    sessionSummaries.push({
      session,
      id: session.id || `session_${sIdx}`,
      filename: session.filename || 'Untitled document',
      date: sessionDate,
      totalQuestions: session.quiz?.length || 0,
      questionsAnswered: sessionTotalAnswered,
      accuracy: sessionAccuracy,
      flashcardCount: flashcards.length,
      flashcardsReviewed: sessionFlashcardReviews,
      dueFlashcards: sessionDueCards,
      hasCompletedExam: !!(completedExam && completedExam.status === 'submitted'),
      examScore: completedExam ? `${sessionExamCorrect}/${completedExam.examQuestions?.length || 0}` : null,
      examPercentage: completedExam && completedExam.examQuestions?.length
        ? Math.round((sessionExamCorrect / completedExam.examQuestions.length) * 100)
        : null,
    });
  });

  // Evaluate All Topics using existing Focus Areas engine
  const evaluatedTopics = [];
  topicMap.forEach((item) => {
    const stats = evaluateTopicPerformance(item.flashcards, item.attempts);
    evaluatedTopics.push({
      key: item.key,
      label: item.label,
      status: stats.status,
      evidence: stats.evidence,
      score: stats.score,
      positiveCount: stats.positiveCount,
      negativeCount: stats.negativeCount,
      totalInteractions: stats.totalInteractions,
      session: item.sessionRef,
    });
  });

  // Sort Focus Areas
  const priorityFocusAreas = evaluatedTopics
    .filter((t) => t.status === 'needs_review' || t.status === 'developing')
    .sort((a, b) => {
      // Prioritize needs_review first
      if (a.status === 'needs_review' && b.status !== 'needs_review') return -1;
      if (b.status === 'needs_review' && a.status !== 'needs_review') return 1;
      return a.score - b.score;
    })
    .slice(0, 5);

  const strongTopics = evaluatedTopics
    .filter((t) => t.status === 'strong')
    .sort((a, b) => b.positiveCount - a.positiveCount)
    .slice(0, 5);

  // Overall Questions Answered & Accuracy
  const totalQuestionsAnswered = totalPracticeAnswered + totalExamAnswered;
  const totalCorrect = totalPracticeCorrect + totalExamCorrect;
  const overallAccuracy = totalQuestionsAnswered > 0
    ? Math.round((totalCorrect / totalQuestionsAnswered) * 100)
    : null;

  const practiceAccuracy = totalPracticeAnswered > 0
    ? Math.round((totalPracticeCorrect / totalPracticeAnswered) * 100)
    : null;

  const examAccuracy = totalExamAnswered > 0
    ? Math.round((totalExamCorrect / totalExamAnswered) * 100)
    : null;

  // Sort Recent Activity (latest first)
  const recentActivity = allEvents
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  // Sort Recent Exams (latest first)
  recentExams.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Determine What To Do Next (deterministic student-oriented recommendations)
  const nextActions = [];

  if (totalDueFlashcards > 0) {
    const dueSession = sessions.find((s) =>
      Array.isArray(s.flashcards) && s.flashcards.some((fc) => {
        const nr = fc.review?.nextReviewAt || fc.nextReviewAt || fc.nextReview;
        return nr && new Date(nr).getTime() <= Date.now();
      })
    ) || sessions[0];

    nextActions.push({
      id: 'due_flashcards',
      type: 'flashcards',
      title: `${totalDueFlashcards} flashcard${totalDueFlashcards > 1 ? 's' : ''} due for spaced review`,
      description: 'Strengthen your memory retention with active recall.',
      buttonLabel: 'Review Now',
      targetTab: 'flashcards',
      session: dueSession,
    });
  }

  if (priorityFocusAreas.length > 0) {
    const focusTopic = priorityFocusAreas[0];
    nextActions.push({
      id: 'focus_practice',
      type: 'focus',
      title: `"${focusTopic.label}" needs attention`,
      description: `${priorityFocusAreas.length} topic${priorityFocusAreas.length > 1 ? 's require' : ' requires'} targeted practice.`,
      buttonLabel: 'Practice Focus Areas',
      targetTab: 'focus',
      session: focusTopic.session || sessions[0],
    });
  }

  if (sessions.length > 0) {
    const latestSession = sessions[0];
    nextActions.push({
      id: 'continue_session',
      type: 'session',
      title: `Continue "${latestSession.filename || 'Study Material'}"`,
      description: 'Resume your latest study session or take a quiz practice.',
      buttonLabel: 'Open Session',
      targetTab: 'summary',
      session: latestSession,
    });
  }

  const hasActivity = totalQuestionsAnswered > 0 || totalFlashcardRatings > 0 || recentExams.length > 0;

  return {
    isEmpty: false,
    hasSessionsOnly: !hasActivity,
    totalSessions: sessions.length,
    totalQuestionsAnswered,
    overallAccuracy,
    practiceAccuracy,
    examAccuracy,
    totalFlashcardsReviewed: totalFlashcardRatings,
    dueFlashcardsCount: totalDueFlashcards,
    practiceAnsweredCount: totalPracticeAnswered,
    practiceCorrectCount: totalPracticeCorrect,
    examAnsweredCount: totalExamAnswered,
    examCorrectCount: totalExamCorrect,
    priorityFocusAreas,
    strongTopics,
    recentActivity,
    recentExams,
    sessionSummaries,
    dailyActivity: Object.values(last7DaysMap),
    nextActions,
  };
}
