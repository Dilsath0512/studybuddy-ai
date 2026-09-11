/**
 * lib/userStorage.js
 * User-Scoped Storage and Privacy Isolation Layer.
 * Guarantees all study data, history, and progress are strictly isolated by Firebase UID.
 * Prevents cross-user data leakage, wipes active private state on logout,
 * and maintains temporary anonymous isolation for non-signed-in users.
 */

const SESSION_USER_KEY = 'studybuddy_active_user';
const LEGACY_STORAGE_KEY = 'studybuddy-history';

/**
 * Get active user from localStorage safely
 */
export function getActiveUser() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(SESSION_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (_) {
    return null;
  }
}

/**
 * Generate a user-scoped localStorage key based on Firebase UID
 */
export function getUserHistoryKey(user = null) {
  const active = user || getActiveUser();
  if (active && (active.id || active.uid || active.email)) {
    const safeId = (active.id || active.uid || active.email).replace(/[^a-zA-Z0-9_-]/g, '_');
    return `studybuddy_history_${safeId}`;
  }
  return 'studybuddy_history_guest';
}

/**
 * Generate a user-scoped key for persisting active study session ID
 */
export function getActiveSessionIdKey(user = null) {
  const active = user || getActiveUser();
  if (active && (active.id || active.uid || active.email)) {
    const safeId = (active.id || active.uid || active.email).replace(/[^a-zA-Z0-9_-]/g, '_');
    return `studybuddy_active_session_id_${safeId}`;
  }
  return 'studybuddy_active_session_id_guest';
}

/**
 * Get the current active session ID for the given user
 */
export function getActiveSessionId(user = null) {
  if (typeof window === 'undefined') return null;
  const key = getActiveSessionIdKey(user);
  try {
    return localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

/**
 * Persist the current active session ID for the given user
 */
export function setActiveSessionId(user = null, sessionId = null) {
  if (typeof window === 'undefined') return;
  const key = getActiveSessionIdKey(user);
  try {
    if (sessionId) {
      localStorage.setItem(key, String(sessionId));
    } else {
      localStorage.removeItem(key);
    }
  } catch (_) {}
}

/**
 * Retrieve study history sessions strictly for the given user.
 * Includes automatic one-time migration of legacy data to the first logged-in user.
 */
export function getUserHistory(user = null) {
  if (typeof window === 'undefined') return [];
  const active = user || getActiveUser();
  const key = getUserHistoryKey(active);

  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }

    // Legacy migration: If user is authenticated and their scoped history is empty,
    // check if legacy unscoped history exists. Migrate it once and clear legacy key.
    if (active && (active.id || active.uid) && key !== 'studybuddy_history_guest') {
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        try {
          const parsedLegacy = JSON.parse(legacy);
          if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
            localStorage.setItem(key, JSON.stringify(parsedLegacy));
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            return parsedLegacy;
          }
        } catch (_) {}
      }
    }

    return [];
  } catch (_) {
    return [];
  }
}

/**
 * Save study history sessions strictly for the given user.
 */
export function saveUserHistory(user = null, historyArray = []) {
  if (typeof window === 'undefined') return;
  const active = user || getActiveUser();
  const key = getUserHistoryKey(active);
  try {
    localStorage.setItem(key, JSON.stringify(Array.isArray(historyArray) ? historyArray : []));
  } catch (_) {}
}

/**
 * Generate a user-scoped localStorage key for exam study plans
 */
export function getUserPlansKey(user = null) {
  const active = user || getActiveUser();
  if (active && (active.id || active.uid || active.email)) {
    const safeId = (active.id || active.uid || active.email).replace(/[^a-zA-Z0-9_-]/g, '_');
    return `studybuddy_plans_${safeId}`;
  }
  return 'studybuddy_plans_guest';
}

/**
 * Retrieve exam study plans strictly for the given user.
 */
export function getUserPlans(user = null) {
  if (typeof window === 'undefined') return [];
  const active = user || getActiveUser();
  const key = getUserPlansKey(active);
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
    return [];
  } catch (_) {
    return [];
  }
}

/**
 * Save exam study plans strictly for the given user.
 */
export function saveUserPlans(user = null, plansArray = []) {
  if (typeof window === 'undefined') return;
  const active = user || getActiveUser();
  const key = getUserPlansKey(active);
  try {
    localStorage.setItem(key, JSON.stringify(Array.isArray(plansArray) ? plansArray : []));
  } catch (_) {}
}

/**
 * Save or update a single plan in user's plan list.
 */
export function saveUserPlan(user = null, plan) {
  if (!plan || !plan.planId) return;
  const plans = getUserPlans(user);
  const existingIdx = plans.findIndex((p) => p.planId === plan.planId);
  if (existingIdx !== -1) {
    plans[existingIdx] = { ...plans[existingIdx], ...plan, updatedAt: new Date().toISOString() };
  } else {
    plans.unshift({ ...plan, createdAt: plan.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  saveUserPlans(user, plans);
}

/**
 * Delete a plan from user's plan list.
 */
export function deleteUserPlan(user = null, planId) {
  if (!planId) return;
  const plans = getUserPlans(user);
  const filtered = plans.filter((p) => p.planId !== planId);
  saveUserPlans(user, filtered);
}

/**
 * Immediately clear active in-memory / session storage state on logout.
 * Purges active document result, target tabs, active exams, and completed exams from the current session.
 */
export function clearActiveSessionState() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem('studyResult');
    sessionStorage.removeItem('studybuddy_target_tab');

    // Remove all session-scoped exam keys
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (
        k &&
        (k.startsWith('studybuddy_active_exam_') ||
         k.startsWith('studybuddy_completed_exam_') ||
         k.startsWith('studybuddy_'))
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch (_) {}
}
