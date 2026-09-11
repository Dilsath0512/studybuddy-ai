/**
 * lib/planner.js
 * Feature 7 — Exam Study Planner Engine
 * Deterministic study plan generation based strictly on real StudyBuddy data:
 * - Focus Areas (Needs Review > Developing > Strong)
 * - Due / Spaced Repetition Flashcards
 * - Question Bank Quiz Practice
 * - Mock Exam Mode Simulations
 * - Key Concepts
 *
 * Zero Gemini calls, zero random generation, 100% data-driven.
 */

import { cleanTopicLabel, normalizeTopicKey, evaluateTopicPerformance } from './focusAreas.js';
import { isCardDue } from './spacedRepetition.js';

export const STUDY_DAYS_DEFAULT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DAY_MAP = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Format date to YYYY-MM-DD in local time
 */
export function formatLocalISODate(dateObj) {
  const d = new Date(dateObj);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Count how many flashcards in target sessions are genuinely due by a given date
 */
export function getDueFlashcardsCountByDate(sessions = [], targetDateStr = null, sessionIdFilter = null) {
  let count = 0;
  let targetTimestamp = Date.now();

  if (targetDateStr) {
    try {
      const [y, m, d] = targetDateStr.split('-').map(Number);
      targetTimestamp = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
    } catch (_) {
      targetTimestamp = Date.now();
    }
  }

  const targetSessions = sessionIdFilter
    ? sessions.filter((s) => s && (s.id === sessionIdFilter || s.filename === sessionIdFilter))
    : sessions;

  const effectiveSessions = targetSessions.length > 0 ? targetSessions : sessions;

  effectiveSessions.forEach((session) => {
    if (!session) return;
    const flashcards = Array.isArray(session.flashcards) ? session.flashcards : [];
    flashcards.forEach((fc) => {
      const nextReview = fc.review?.nextReviewAt || fc.nextReviewAt || fc.nextReview;
      if (!nextReview) {
        // Unreviewed card is due
        count++;
      } else {
        const dueTime = new Date(nextReview).getTime();
        if (dueTime <= targetTimestamp) {
          count++;
        }
      }
    });
  });

  return count;
}

/**
 * Dynamically syncs plan tasks with live session data (e.g. updated due flashcards)
 * so future tasks never display stale due counts after cards have been reviewed.
 */
export function syncPlanTasksWithLiveSessions(plan, allUserSessions = []) {
  if (!plan || !Array.isArray(plan.tasks)) return plan;

  const selectedSessions = allUserSessions.filter((s) =>
    (plan.selectedStudySessionIds || []).includes(s.id) ||
    (s.filename && (plan.selectedStudySessionIds || []).includes(s.filename))
  );
  const effectiveSessions = selectedSessions.length > 0 ? selectedSessions : allUserSessions;

  let hasChanges = false;
  const updatedTasks = plan.tasks.map((task) => {
    if (task.type === 'flashcards_due' && !task.completed) {
      const liveDueCount = getDueFlashcardsCountByDate(
        effectiveSessions,
        task.date,
        task.studySessionId
      );

      let newTitle = task.title;
      let newDescription = task.description;
      let newSubmode = task.targetSubmode;

      if (liveDueCount > 0) {
        newTitle = `Spaced Review: ${liveDueCount} Due Flashcard${liveDueCount > 1 ? 's' : ''}`;
        newDescription = 'Rate cards (Again, Hard, Good, Easy) to strengthen memory retention';
        newSubmode = 'due';
      } else {
        newTitle = 'Active Recall Flashcard Review';
        newDescription = 'Review key flashcards to reinforce memory retention';
        newSubmode = 'all';
      }

      if (
        newTitle !== task.title ||
        newDescription !== task.description ||
        newSubmode !== task.targetSubmode
      ) {
        hasChanges = true;
        return {
          ...task,
          title: newTitle,
          description: newDescription,
          targetSubmode: newSubmode,
        };
      }
    }
    return task;
  });

  if (!hasChanges) return plan;

  return {
    ...plan,
    tasks: updatedTasks,
  };
}

/**
 * Calculate difference in whole calendar days between two YYYY-MM-DD dates
 */
export function getDaysDifference(fromDateStr, toDateStr) {
  try {
    const [y1, m1, d1] = fromDateStr.split('-').map(Number);
    const [y2, m2, d2] = toDateStr.split('-').map(Number);
    const date1 = new Date(y1, m1 - 1, d1);
    const date2 = new Date(y2, m2 - 1, d2);
    const diffMs = date2.getTime() - date1.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  } catch (_) {
    return 0;
  }
}

/**
 * Generate list of matching study dates between today and the exam date
 */
export function getAvailableStudyDates(startDateStr, examDateStr, selectedDays = STUDY_DAYS_DEFAULT) {
  const dates = [];
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [ey, em, ed] = examDateStr.split('-').map(Number);

  let cur = new Date(sy, sm - 1, sd);
  const exam = new Date(ey, em - 1, ed);

  while (cur <= exam) {
    const dayName = DAY_MAP[cur.getDay()];
    if (selectedDays.includes(dayName)) {
      dates.push(formatLocalISODate(cur));
    }
    cur.setDate(cur.getDate() + 1);
  }

  return dates;
}

/**
 * Extract and analyze study assets from selected sessions
 */
export function analyzeStudySessions(selectedSessions = []) {
  const topicMap = new Map();
  const allFlashcards = [];
  const dueFlashcards = [];
  const allQuizzes = [];
  const allKeyPoints = [];

  selectedSessions.forEach((session) => {
    if (!session) return;
    const sId = session.id || session.filename;
    const sFilename = session.filename || 'Study Material';

    // 1. Flashcards & Topics
    const flashcards = Array.isArray(session.flashcards) ? session.flashcards : [];
    flashcards.forEach((fc, fcIdx) => {
      let topicName = fc.topic;
      if (!topicName && Array.isArray(session.keyPoints) && session.keyPoints[fcIdx]) {
        const parts = session.keyPoints[fcIdx].split(':');
        if (parts.length > 1) topicName = parts[0].trim();
      }

      const cleanLabel = cleanTopicLabel(topicName || '');
      const key = normalizeTopicKey(cleanLabel || topicName || '');

      if (key) {
        if (!topicMap.has(key)) {
          topicMap.set(key, {
            key,
            label: cleanLabel || topicName,
            flashcards: [],
            quizQuestions: [],
            attempts: [],
            sessionId: sId,
            sessionFilename: sFilename,
            sessionRef: session,
          });
        }
        topicMap.get(key).flashcards.push(fc);
      }

      allFlashcards.push({ ...fc, sessionId: sId, sessionFilename: sFilename });
      if (isCardDue(fc)) {
        dueFlashcards.push({ ...fc, sessionId: sId, sessionFilename: sFilename });
      }
    });

    // 2. Quiz Questions & Quiz Attempts
    const quiz = Array.isArray(session.quiz) ? session.quiz : [];
    const quizAttempts = Array.isArray(session.quizAttempts) ? session.quizAttempts : [];

    quiz.forEach((q) => {
      allQuizzes.push({ ...q, sessionId: sId, sessionFilename: sFilename });
      const cleanLabel = cleanTopicLabel(q.topic || '');
      const key = normalizeTopicKey(cleanLabel || q.topic || '');
      if (key) {
        if (!topicMap.has(key)) {
          topicMap.set(key, {
            key,
            label: cleanLabel || q.topic,
            flashcards: [],
            quizQuestions: [],
            attempts: [],
            sessionId: sId,
            sessionFilename: sFilename,
            sessionRef: session,
          });
        }
        topicMap.get(key).quizQuestions.push(q);
      }
    });

    quizAttempts.forEach((att) => {
      if (att && att.selectedOption) {
        const cleanLabel = cleanTopicLabel(att.topic || '');
        const key = normalizeTopicKey(cleanLabel || att.topic || '');
        if (key && topicMap.has(key)) {
          topicMap.get(key).attempts.push(att);
        }
      }
    });

    // 3. Key Concepts
    const keyPoints = Array.isArray(session.keyPoints) ? session.keyPoints : [];
    keyPoints.forEach((kp, idx) => {
      allKeyPoints.push({
        text: kp,
        index: idx,
        sessionId: sId,
        sessionFilename: sFilename,
        sessionRef: session,
      });
    });
  });

  // Evaluate Topic Performance using existing Focus Areas rules
  const evaluatedTopics = [];
  topicMap.forEach((item) => {
    const stats = evaluateTopicPerformance(item.flashcards, item.attempts);
    evaluatedTopics.push({
      key: item.key,
      label: item.label,
      status: stats.status,
      score: stats.score,
      positiveCount: stats.positiveCount,
      negativeCount: stats.negativeCount,
      totalInteractions: stats.totalInteractions,
      sessionId: item.sessionId,
      sessionFilename: item.sessionFilename,
      sessionRef: item.sessionRef,
      flashcardCount: item.flashcards.length,
      quizCount: item.quizQuestions.length,
    });
  });

  // Sort topics by priority: Needs Review > Developing > Unstudied > Strong
  const needsReviewTopics = evaluatedTopics
    .filter((t) => t.status === 'needs_review')
    .sort((a, b) => a.score - b.score);

  const developingTopics = evaluatedTopics
    .filter((t) => t.status === 'developing')
    .sort((a, b) => a.score - b.score);

  const unstudiedTopics = evaluatedTopics
    .filter((t) => t.status === 'unstudied');

  const strongTopics = evaluatedTopics
    .filter((t) => t.status === 'strong')
    .sort((a, b) => b.positiveCount - a.positiveCount);

  return {
    evaluatedTopics,
    needsReviewTopics,
    developingTopics,
    unstudiedTopics,
    strongTopics,
    allFlashcards,
    dueFlashcards,
    allQuizzes,
    allKeyPoints,
  };
}

/**
 * Generate a complete, balanced, and deterministic Exam Study Plan
 */
export function generateExamStudyPlan({
  planId,
  examName,
  examDate,
  selectedSessionIds = [],
  dailyStudyMinutes = 60,
  selectedStudyDays = STUDY_DAYS_DEFAULT,
  allUserSessions = [],
  existingTasks = [],
}) {
  const todayStr = formatLocalISODate(new Date());
  const safeDailyMinutes = Math.max(20, Math.min(240, Number(dailyStudyMinutes) || 60));

  // 1. Filter sessions
  const selectedSessions = allUserSessions.filter((s) =>
    selectedSessionIds.includes(s.id) || (s.filename && selectedSessionIds.includes(s.filename))
  );

  const fallbackSession = selectedSessions[0] || allUserSessions[0] || { id: 'default', filename: 'Study Session' };
  const fallbackSessionId = fallbackSession.id || 'default';
  const fallbackFilename = fallbackSession.filename || 'Study Session';

  // 2. Extract and prioritize study assets
  const analysis = analyzeStudySessions(selectedSessions);
  const {
    needsReviewTopics,
    developingTopics,
    unstudiedTopics,
    strongTopics,
    dueFlashcards,
    allFlashcards,
    allQuizzes,
    allKeyPoints,
  } = analysis;

  // 3. Get available study dates
  const studyDates = getAvailableStudyDates(todayStr, examDate, selectedStudyDays);

  if (studyDates.length === 0) {
    studyDates.push(todayStr);
  }

  // 4. Preserve existing completed tasks if rescheduling
  const completedTasks = (existingTasks || []).filter((t) => t.completed);
  const completedTaskIds = new Set(completedTasks.map((t) => t.taskId));

  const totalDays = studyDates.length;
  const newTasks = [];

  let needsReviewIndex = 0;
  let developingIndex = 0;
  let unstudiedIndex = 0;
  let strongIndex = 0;
  let keyPointIndex = 0;

  studyDates.forEach((dateStr, dayIndex) => {
    const daysUntilExam = getDaysDifference(dateStr, examDate);
    let dayRemainingMinutes = safeDailyMinutes;
    let taskSeq = 1;

    const makeTaskId = (type) => `task_${planId || 'plan'}_${dateStr}_${taskSeq++}_${type}`;

    // CASE A: FINAL DAY BEFORE EXAM (or exam day)
    // Keep it light: Key concept summaries, light due flashcards, quick confidence review
    if (daysUntilExam <= 1 && totalDays > 1) {
      if (allKeyPoints.length > 0 && dayRemainingMinutes >= 15) {
        newTasks.push({
          taskId: makeTaskId('key_concepts'),
          date: dateStr,
          type: 'key_concepts',
          title: 'Final Key Concept Revision',
          description: `Review essential core principles before ${examName}`,
          durationMinutes: 15,
          studySessionId: allKeyPoints[0].sessionId || fallbackSessionId,
          studySessionFilename: allKeyPoints[0].sessionFilename || fallbackFilename,
          targetTab: 'keypoints',
          targetSubmode: null,
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= 15;
      }

      if (allFlashcards.length > 0 && dayRemainingMinutes >= 15) {
        newTasks.push({
          taskId: makeTaskId('flashcards_due'),
          date: dateStr,
          type: 'flashcards_due',
          title: dueFlashcards.length > 0 ? `Review ${dueFlashcards.length} Due Flashcards` : 'Active Recall Flashcard Review',
          description: 'Reinforce memorization through spaced repetition ratings',
          durationMinutes: 15,
          studySessionId: allFlashcards[0].sessionId || fallbackSessionId,
          studySessionFilename: allFlashcards[0].sessionFilename || fallbackFilename,
          targetTab: 'flashcards',
          targetSubmode: 'due',
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= 15;
      }

      if (dayRemainingMinutes >= 15) {
        const topWeak = needsReviewTopics[0] || developingTopics[0] || null;
        newTasks.push({
          taskId: makeTaskId('focus_review'),
          date: dateStr,
          type: topWeak ? 'focus_review' : 'session_review',
          title: topWeak ? `Final Check: ${topWeak.label}` : 'Final High-Yield Review',
          description: topWeak ? 'Quick confidence check on your priority focus area' : 'Read session overview and summary',
          durationMinutes: dayRemainingMinutes,
          studySessionId: topWeak ? topWeak.sessionId : fallbackSessionId,
          studySessionFilename: topWeak ? topWeak.sessionFilename : fallbackFilename,
          topicKey: topWeak?.key || null,
          topicLabel: topWeak?.label || null,
          targetTab: topWeak ? 'focus' : 'summary',
          targetSubmode: null,
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes = 0;
      }
      return;
    }

    // CASE B: 2 TO 3 DAYS BEFORE EXAM
    // Include full Mock Exam Simulation
    if (daysUntilExam <= 3 && daysUntilExam >= 2 && safeDailyMinutes >= 30) {
      const examDuration = Math.min(30, Math.floor(safeDailyMinutes * 0.5));
      newTasks.push({
        taskId: makeTaskId('mock_exam'),
        date: dateStr,
        type: 'mock_exam',
        title: `Timed Exam Simulation — ${examName}`,
        description: 'Complete a realistic mock exam to test speed and accuracy under exam conditions',
        durationMinutes: examDuration,
        studySessionId: fallbackSessionId,
        studySessionFilename: fallbackFilename,
        targetTab: 'quiz',
        targetSubmode: 'exam',
        completed: false,
        completedAt: null,
      });
      dayRemainingMinutes -= examDuration;
    }

    // CASE C: REGULAR STUDY DAYS (Priority: Needs Review > Developing > Due Flashcards > Key Concepts > Quiz > Strong)
    
    // 1. High Priority Weak Topic (Needs Review) — 20 min
    if (needsReviewTopics.length > 0 && dayRemainingMinutes >= 20) {
      const topic = needsReviewTopics[needsReviewIndex % needsReviewTopics.length];
      needsReviewIndex++;

      newTasks.push({
        taskId: makeTaskId('focus_review'),
        date: dateStr,
        type: 'focus_review',
        title: `Focus Practice: ${topic.label}`,
        description: 'Targeted practice on high-priority weak concept identified in Focus Areas',
        durationMinutes: 20,
        studySessionId: topic.sessionId,
        studySessionFilename: topic.sessionFilename,
        topicKey: topic.key,
        topicLabel: topic.label,
        targetTab: 'focus',
        targetSubmode: null,
        completed: false,
        completedAt: null,
      });
      dayRemainingMinutes -= 20;
    }

    // 2. Due Flashcards or Spaced Review — 15 min
    if (allFlashcards.length > 0 && dayRemainingMinutes >= 15) {
      const isDueDay = dayIndex % 2 === 0 || dueFlashcards.length > 0;
      if (isDueDay) {
        newTasks.push({
          taskId: makeTaskId('flashcards_due'),
          date: dateStr,
          type: 'flashcards_due',
          title: dueFlashcards.length > 0 ? `Spaced Review: ${Math.min(10, dueFlashcards.length)} Due Flashcards` : 'Spaced Repetition Flashcards',
          description: 'Rate cards (Again, Hard, Good, Easy) to strengthen memory retention',
          durationMinutes: 15,
          studySessionId: allFlashcards[0].sessionId || fallbackSessionId,
          studySessionFilename: allFlashcards[0].sessionFilename || fallbackFilename,
          targetTab: 'flashcards',
          targetSubmode: 'due',
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= 15;
      }
    }

    // 3. Developing Topic or Question Bank Quiz Practice — 15 min
    if (developingTopics.length > 0 && dayRemainingMinutes >= 15) {
      const topic = developingTopics[developingIndex % developingTopics.length];
      developingIndex++;

      newTasks.push({
        taskId: makeTaskId('quiz_practice'),
        date: dateStr,
        type: 'quiz_practice',
        title: `Quiz Practice: ${topic.label}`,
        description: 'Practice targeted active recall questions to build mastery',
        durationMinutes: 15,
        studySessionId: topic.sessionId,
        studySessionFilename: topic.sessionFilename,
        topicKey: topic.key,
        topicLabel: topic.label,
        targetTab: 'quiz',
        targetSubmode: 'practice',
        completed: false,
        completedAt: null,
      });
      dayRemainingMinutes -= 15;
    } else if (allQuizzes.length > 0 && dayRemainingMinutes >= 15) {
      newTasks.push({
        taskId: makeTaskId('quiz_practice'),
        date: dateStr,
        type: 'quiz_practice',
        title: 'Mixed Quiz Practice',
        description: 'Practice multiple-choice questions from your Question Bank',
        durationMinutes: 15,
        studySessionId: fallbackSessionId,
        studySessionFilename: fallbackFilename,
        targetTab: 'quiz',
        targetSubmode: 'practice',
        completed: false,
        completedAt: null,
      });
      dayRemainingMinutes -= 15;
    }

    // 4. Key Concepts / Unstudied Topic Review — 10 to 15 min
    if (dayRemainingMinutes >= 10) {
      if (unstudiedTopics.length > 0) {
        const topic = unstudiedTopics[unstudiedIndex % unstudiedTopics.length];
        unstudiedIndex++;

        newTasks.push({
          taskId: makeTaskId('key_concepts'),
          date: dateStr,
          type: 'key_concepts',
          title: `Study Concept: ${topic.label}`,
          description: 'Read key points and explanations to establish initial understanding',
          durationMinutes: Math.min(15, dayRemainingMinutes),
          studySessionId: topic.sessionId,
          studySessionFilename: topic.sessionFilename,
          topicKey: topic.key,
          topicLabel: topic.label,
          targetTab: 'keypoints',
          targetSubmode: null,
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= Math.min(15, dayRemainingMinutes);
      } else if (allKeyPoints.length > 0) {
        const kp = allKeyPoints[keyPointIndex % allKeyPoints.length];
        keyPointIndex++;

        newTasks.push({
          taskId: makeTaskId('key_concepts'),
          date: dateStr,
          type: 'key_concepts',
          title: 'Review Key Concepts',
          description: 'Review structured bullet points and definitions from your notes',
          durationMinutes: Math.min(15, dayRemainingMinutes),
          studySessionId: kp.sessionId || fallbackSessionId,
          studySessionFilename: kp.sessionFilename || fallbackFilename,
          targetTab: 'keypoints',
          targetSubmode: null,
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= Math.min(15, dayRemainingMinutes);
      } else if (strongTopics.length > 0) {
        const topic = strongTopics[strongIndex % strongTopics.length];
        strongIndex++;

        newTasks.push({
          taskId: makeTaskId('focus_review'),
          date: dateStr,
          type: 'focus_review',
          title: `Quick Revision: ${topic.label}`,
          description: 'Light maintenance revision on strong concepts',
          durationMinutes: Math.min(15, dayRemainingMinutes),
          studySessionId: topic.sessionId,
          studySessionFilename: topic.sessionFilename,
          topicKey: topic.key,
          topicLabel: topic.label,
          targetTab: 'focus',
          targetSubmode: null,
          completed: false,
          completedAt: null,
        });
        dayRemainingMinutes -= Math.min(15, dayRemainingMinutes);
      }
    }
  });

  // 5. Merge with previous completed tasks to prevent losing completion history
  const combinedTasks = [
    ...completedTasks,
    ...newTasks.filter((t) => !completedTaskIds.has(t.taskId)),
  ].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.taskId || '').localeCompare(b.taskId || '');
  });

  return {
    planId: planId || `plan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    examName: examName.trim(),
    examDate,
    selectedStudySessionIds: selectedSessionIds,
    dailyStudyMinutes: safeDailyMinutes,
    selectedStudyDays,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isArchived: false,
    tasks: combinedTasks,
  };
}

/**
 * Calculate plan metrics, status, and daily task buckets
 */
export function getPlanStats(plan) {
  if (!plan || !Array.isArray(plan.tasks)) {
    return {
      totalTasks: 0,
      completedTasks: 0,
      percentComplete: 0,
      daysUntilExam: 0,
      isExamToday: false,
      isExamTomorrow: false,
      isExamPast: false,
      countdownLabel: '',
      todaysTasks: [],
      todaysIncomplete: [],
      todaysRemainingMinutes: 0,
      isTodayComplete: false,
      missedTasks: [],
      upcomingGrouped: [],
    };
  }

  const todayStr = formatLocalISODate(new Date());
  const daysUntilExam = getDaysDifference(todayStr, plan.examDate);

  const isExamPast = daysUntilExam < 0;
  const isExamToday = daysUntilExam === 0;
  const isExamTomorrow = daysUntilExam === 1;

  let countdownLabel = '';
  if (isExamPast) countdownLabel = 'Exam date reached';
  else if (isExamToday) countdownLabel = 'Exam today';
  else if (isExamTomorrow) countdownLabel = 'Exam tomorrow';
  else countdownLabel = `${daysUntilExam} days until exam`;

  const totalTasks = plan.tasks.length;
  const completedTasks = plan.tasks.filter((t) => t.completed).length;
  const percentComplete = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Tasks for today
  const todaysTasks = plan.tasks.filter((t) => t.date === todayStr);
  const todaysIncomplete = todaysTasks.filter((t) => !t.completed);
  const todaysRemainingMinutes = todaysIncomplete.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
  const isTodayComplete = todaysTasks.length > 0 && todaysIncomplete.length === 0;

  // Missed tasks: scheduled before today and not completed
  const missedTasks = plan.tasks.filter((t) => t.date < todayStr && !t.completed);

  // Group upcoming tasks by date (starting from tomorrow)
  const upcomingMap = new Map();
  plan.tasks.forEach((t) => {
    if (t.date > todayStr) {
      if (!upcomingMap.has(t.date)) {
        upcomingMap.set(t.date, []);
      }
      upcomingMap.get(t.date).push(t);
    }
  });

  const upcomingGrouped = Array.from(upcomingMap.entries())
    .map(([date, tasks]) => {
      const diff = getDaysDifference(todayStr, date);
      let dayLabel = date;
      try {
        const [y, m, d] = date.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);
        if (diff === 1) dayLabel = 'Tomorrow';
        else dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      } catch (_) {}

      return {
        date,
        dayLabel,
        daysAway: diff,
        totalMinutes: tasks.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0),
        tasks,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalTasks,
    completedTasks,
    percentComplete,
    daysUntilExam,
    isExamToday,
    isExamTomorrow,
    isExamPast,
    countdownLabel,
    todaysTasks,
    todaysIncomplete,
    todaysRemainingMinutes,
    isTodayComplete,
    missedTasks,
    upcomingGrouped,
  };
}
