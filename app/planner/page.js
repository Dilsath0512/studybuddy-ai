/**
 * app/planner/page.js
 * Feature 7 — Exam Study Planner
 * Data-driven, student-focused study schedule tailored to exam dates, available daily time,
 * real Focus Areas weak topics, due flashcards, Question Bank quizzes, and mock exams.
 *
 * Zero Gemini calls, zero gamification, 100% deterministic coordination of existing features.
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Target,
  BrainCircuit,
  Layers,
  FileText,
  Plus,
  Trash2,
  Edit3,
  Archive,
  RefreshCw,
  Lock,
  ChevronRight,
  Sparkles,
  RotateCcw,
  Check
} from 'lucide-react';

import { useAuth } from '@/components/AuthContext';
import {
  getUserHistory,
  getUserPlans,
  saveUserPlans,
  saveUserPlan,
  deleteUserPlan,
  setActiveSessionId,
} from '@/lib/userStorage';
import {
  generateExamStudyPlan,
  getPlanStats,
  formatLocalISODate,
  syncPlanTasksWithLiveSessions,
  STUDY_DAYS_DEFAULT,
} from '@/lib/planner';

const DAILY_TIME_CHOICES = [
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' },
];

export default function PlannerPage() {
  const router = useRouter();
  const { user, mounted, openAuth } = useAuth();

  const [plans, setPlans] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form State for Create / Edit
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [selectedSessionIds, setSelectedSessionIds] = useState([]);
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [customMinutes, setCustomMinutes] = useState('');
  const [isCustomMinutes, setIsCustomMinutes] = useState(false);
  const [selectedStudyDays, setSelectedStudyDays] = useState(STUDY_DAYS_DEFAULT);
  const [formError, setFormError] = useState('');

  // Load User Plans & Study Sessions
  useEffect(() => {
    if (!mounted) return;
    if (user) {
      try {
        const userPlans = getUserPlans(user);
        setPlans(userPlans);
        if (userPlans.length > 0 && !activePlanId) {
          setActivePlanId(userPlans[0].planId);
        }

        const userSessions = getUserHistory(user);
        setSessions(userSessions);
      } catch (_) {
        setPlans([]);
        setSessions([]);
      }
    } else {
      setPlans([]);
      setSessions([]);
    }
  }, [user, mounted]);

  // Prevent background scrolling while modal is open
  useEffect(() => {
    if (isModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isModalOpen]);

  // Selected active plan (dynamically synced with live session metadata such as due flashcards)
  const activePlan = useMemo(() => {
    if (!plans || plans.length === 0) return null;
    const rawPlan = plans.find((p) => p.planId === activePlanId) || plans[0] || null;
    if (!rawPlan) return null;
    return syncPlanTasksWithLiveSessions(rawPlan, sessions);
  }, [plans, activePlanId, sessions]);

  // Plan Statistics
  const stats = useMemo(() => {
    return getPlanStats(activePlan);
  }, [activePlan]);

  // Open Modal for Creating Plan
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setExamName('');
    
    // Default exam date = 7 days from now
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setExamDate(formatLocalISODate(nextWeek));

    // Default select all available user sessions
    setSelectedSessionIds(sessions.map((s) => s.id || s.filename));
    setDailyMinutes(60);
    setIsCustomMinutes(false);
    setCustomMinutes('');
    setSelectedStudyDays(STUDY_DAYS_DEFAULT);
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Modal for Editing / Rescheduling Plan
  const handleOpenEditModal = () => {
    if (!activePlan) return;
    setIsEditing(true);
    setExamName(activePlan.examName);
    setExamDate(activePlan.examDate);
    setSelectedSessionIds(activePlan.selectedStudySessionIds || []);
    
    const minutes = activePlan.dailyStudyMinutes || 60;
    if ([30, 60, 90, 120].includes(minutes)) {
      setDailyMinutes(minutes);
      setIsCustomMinutes(false);
    } else {
      setIsCustomMinutes(true);
      setCustomMinutes(String(minutes));
    }

    setSelectedStudyDays(activePlan.selectedStudyDays || STUDY_DAYS_DEFAULT);
    setFormError('');
    setIsModalOpen(true);
  };

  // Toggle session selection
  const handleToggleSession = (sessionId) => {
    setSelectedSessionIds((prev) => {
      if (prev.includes(sessionId)) {
        return prev.filter((id) => id !== sessionId);
      } else {
        return [...prev, sessionId];
      }
    });
  };

  // Toggle study day selection
  const handleToggleStudyDay = (day) => {
    setSelectedStudyDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // Keep at least 1 day
        return prev.filter((d) => d !== day);
      } else {
        return [...prev, day];
      }
    });
  };

  // Save Plan (Create or Update)
  const handleSubmitPlan = (e) => {
    e.preventDefault();
    setFormError('');

    if (!examName.trim()) {
      setFormError('Please enter a name for your exam.');
      return;
    }

    if (!examDate) {
      setFormError('Please select your exam date.');
      return;
    }

    const todayStr = formatLocalISODate(new Date());
    if (examDate < todayStr && !isEditing) {
      setFormError('Please select a future exam date.');
      return;
    }

    const effectiveMinutes = isCustomMinutes
      ? parseInt(customMinutes, 10) || 60
      : dailyMinutes;

    if (effectiveMinutes < 15 || effectiveMinutes > 360) {
      setFormError('Daily study time must be between 15 and 360 minutes.');
      return;
    }

    try {
      const generatedPlan = generateExamStudyPlan({
        planId: isEditing && activePlan ? activePlan.planId : undefined,
        examName: examName.trim(),
        examDate,
        selectedSessionIds,
        dailyStudyMinutes: effectiveMinutes,
        selectedStudyDays,
        allUserSessions: sessions,
        existingTasks: isEditing && activePlan ? activePlan.tasks : [],
      });

      saveUserPlan(user, generatedPlan);

      // Update local state
      const updatedPlans = getUserPlans(user);
      setPlans(updatedPlans);
      setActivePlanId(generatedPlan.planId);
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to generate study plan.');
    }
  };

  // Toggle Task Completion (Only allowed for Today or Past tasks)
  const handleToggleTaskComplete = (taskId) => {
    if (!activePlan) return;
    const todayStr = formatLocalISODate(new Date());

    const targetTask = activePlan.tasks.find((t) => t.taskId === taskId);
    if (!targetTask) return;

    // Disallow manual completion of future tasks early
    if (targetTask.date > todayStr && !targetTask.completed) {
      return;
    }

    const updatedTasks = activePlan.tasks.map((t) => {
      if (t.taskId === taskId) {
        const isNowCompleted = !t.completed;
        return {
          ...t,
          completed: isNowCompleted,
          completedAt: isNowCompleted ? new Date().toISOString() : null,
        };
      }
      return t;
    });

    const updatedPlan = { ...activePlan, tasks: updatedTasks, updatedAt: new Date().toISOString() };
    saveUserPlan(user, updatedPlan);

    setPlans((prev) => prev.map((p) => (p.planId === updatedPlan.planId ? updatedPlan : p)));
  };

  // Move Missed Tasks to Today or Next Available Study Day
  const handleRescheduleMissedTasks = () => {
    if (!activePlan || stats.missedTasks.length === 0) return;
    const todayStr = formatLocalISODate(new Date());

    const updatedTasks = activePlan.tasks.map((t) => {
      if (t.date < todayStr && !t.completed) {
        return {
          ...t,
          date: todayStr, // Move to today
        };
      }
      return t;
    });

    const updatedPlan = { ...activePlan, tasks: updatedTasks, updatedAt: new Date().toISOString() };
    saveUserPlan(user, updatedPlan);
    setPlans((prev) => prev.map((p) => (p.planId === updatedPlan.planId ? updatedPlan : p)));
  };

  // Delete Plan
  const handleDeletePlan = (planId) => {
    if (!window.confirm('Delete this exam study plan? Your saved study notes and session history will not be affected.')) {
      return;
    }
    deleteUserPlan(user, planId);
    const updated = getUserPlans(user);
    setPlans(updated);
    if (updated.length > 0) {
      setActivePlanId(updated[0].planId);
    } else {
      setActivePlanId(null);
    }
  };

  // Launch Task in StudyBuddy
  const handleLaunchTask = (task) => {
    if (!task) return;
    try {
      // Find matching session from user sessions
      const targetSession = sessions.find(
        (s) => s.id === task.studySessionId || (task.studySessionFilename && s.filename === task.studySessionFilename)
      ) || sessions[0];

      if (targetSession) {
        const payload = { ...targetSession };
        if (task.targetSubmode) {
          payload.lastQuizSubmode = task.targetSubmode;
        }
        if (targetSession.id) {
          setActiveSessionId(user, targetSession.id);
        }
        sessionStorage.setItem('studyResult', JSON.stringify(payload));
        if (task.targetTab) {
          sessionStorage.setItem('studybuddy_target_tab', task.targetTab);
        }
        router.push('/study');
      } else {
        router.push('/dashboard');
      }
    } catch (_) {
      router.push('/study');
    }
  };

  // 1. Auth Loading State (Prevents false unauthenticated flash)
  if (!mounted) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '10px' }}>
        <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading planner...</span>
      </div>
    );
  }

  // 2. Unauthenticated State (Requires Sign-In)
  if (!user) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '72px 20px' }}>
        <div
          style={{
            width: '54px',
            height: '54px',
            margin: '0 auto 18px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(255, 107, 44, 0.35)',
          }}
        >
          <Lock size={24} color="#FFFFFF" />
        </div>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
          Exam Study Planner Access
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 20px', lineHeight: 1.5 }}>
          Sign in to create a customized study timetable for your upcoming exams, powered by your weak topics, quiz question bank, and flashcards.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={openAuth}
            style={{
              padding: '10px 22px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(255, 107, 44, 0.3)',
            }}
          >
            Sign In / Register
          </button>
          <Link
            href="/"
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Min Date for datepicker = today
  const minDate = formatLocalISODate(new Date());

  return (
    <div className="landing-container page-transition" style={{ maxWidth: '960px', padding: '36px 20px 80px' }}>
      {/* ── Page Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          marginBottom: '28px',
          flexWrap: 'wrap',
        }}
        className="animate-fade-in-up"
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Study Planner
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 28px)', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', margin: 0 }}>
            Exam Study Planner
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Build a focused study plan for your upcoming exam.
          </p>
        </div>

        {plans.length > 0 && (
          <button
            onClick={handleOpenCreateModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '9px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            New Study Plan
          </button>
        )}
      </div>

      {/* ── EMPTY STATE (No Study Plans Yet) ── */}
      {plans.length === 0 ? (
        <div
          className="upload-card animate-fade-in-up"
          style={{
            padding: '48px 28px',
            textAlign: 'center',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              margin: '0 auto 20px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(255, 107, 44, 0.15) 0%, rgba(255, 107, 44, 0.05) 100%)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Calendar size={26} color="var(--accent)" strokeWidth={2} />
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
            Plan your exam preparation
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 24px', lineHeight: 1.6 }}>
            Create a daily study plan using your StudyBuddy materials, weak topics, flashcards, and practice questions.
          </p>

          <button
            onClick={handleOpenCreateModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 28px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(255, 107, 44, 0.4)',
            }}
          >
            <Plus size={16} strokeWidth={2.5} />
            Create Study Plan
          </button>
        </div>
      ) : (
        <div>
          {/* ── Plan Switcher Tabs (if multiple plans) ── */}
          {plans.length > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '8px',
                marginBottom: '20px',
              }}
            >
              {plans.map((p) => {
                const isSelected = p.planId === activePlanId;
                const pStats = getPlanStats(p);
                return (
                  <button
                    key={p.planId}
                    onClick={() => setActivePlanId(p.planId)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: isSelected ? 'var(--accent-dim)' : 'var(--surface)',
                      color: isSelected ? 'var(--accent)' : 'var(--text)',
                      fontSize: '13px',
                      fontWeight: isSelected ? 700 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{p.examName}</span>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        backgroundColor: isSelected ? 'rgba(255, 107, 44, 0.2)' : 'var(--surface-2)',
                        color: isSelected ? 'var(--accent)' : 'var(--text-subtle)',
                      }}
                    >
                      {pStats.countdownLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ── Active Plan Header Card ── */}
          {activePlan && (
            <div
              className="upload-card animate-fade-in-up"
              style={{
                padding: '24px 26px',
                marginBottom: '28px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '6px',
                        backgroundColor: stats.isExamToday || stats.isExamTomorrow ? 'rgba(239, 68, 68, 0.12)' : 'var(--accent-dim)',
                        color: stats.isExamToday || stats.isExamTomorrow ? 'var(--danger)' : 'var(--accent)',
                        border: stats.isExamToday || stats.isExamTomorrow ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--accent-border)',
                      }}
                    >
                      {stats.countdownLabel}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
                      Exam: {new Date(activePlan.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                    {activePlan.examName}
                  </h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={handleOpenEditModal}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '6px 12px',
                      borderRadius: '7px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Edit3 size={13} color="var(--accent)" />
                    Update Plan
                  </button>

                  <button
                    onClick={() => handleDeletePlan(activePlan.planId)}
                    aria-label="Delete plan"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '6px',
                      borderRadius: '7px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text-subtle)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--danger)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-subtle)')}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Progress Bar & Details */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                    Plan Progress: {stats.completedTasks} of {stats.totalTasks} tasks completed
                  </span>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    {stats.percentComplete}%
                  </span>
                </div>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--surface-2)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${stats.percentComplete}%`,
                      backgroundColor: 'var(--accent)',
                      borderRadius: '4px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── MISSED TASKS SECTION (If any past incomplete tasks exist) ── */}
          {stats.missedTasks && stats.missedTasks.length > 0 && (
            <div
              className="animate-fade-in-up"
              style={{
                padding: '16px 20px',
                borderRadius: '12px',
                backgroundColor: 'rgba(239, 68, 68, 0.06)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertCircle size={18} color="var(--danger)" />
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                    {stats.missedTasks.length} Missed Study Task{stats.missedTasks.length > 1 ? 's' : ''}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                    Scheduled tasks from past days that were not completed.
                  </p>
                </div>
              </div>

              <button
                onClick={handleRescheduleMissedTasks}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--danger)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={12} />
                Move to Today
              </button>
            </div>
          )}

          {/* ── TODAY'S PLAN SECTION ── */}
          <div style={{ marginBottom: '32px' }} className="animate-fade-in-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                  Today's Plan
                </h2>
                {stats.todaysRemainingMinutes > 0 && (
                  <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '5px', backgroundColor: 'var(--accent-dim)', color: 'var(--accent)' }}>
                    {stats.todaysRemainingMinutes} min remaining
                  </span>
                )}
              </div>
            </div>

            {stats.isTodayComplete ? (
              <div
                style={{
                  padding: '24px 20px',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 10px',
                  }}
                >
                  <CheckCircle2 size={22} color="#10B981" />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>
                  Today's study is complete
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                  You have finished all planned study sessions for today. Great job staying on track!
                </p>
              </div>
            ) : stats.todaysTasks.length === 0 ? (
              <div
                style={{
                  padding: '24px 20px',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                  No study sessions scheduled for today. Check upcoming days below.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {stats.todaysTasks.map((task) => (
                  <TaskCard
                    key={task.taskId}
                    task={task}
                    onToggleComplete={handleToggleTaskComplete}
                    onLaunch={handleLaunchTask}
                  />
                ))}
              </div>
            )}
          </div>

          {/* ── UPCOMING SCHEDULE SECTION ── */}
          {stats.upcomingGrouped.length > 0 && (
            <div className="animate-fade-in-up">
              <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text)', marginBottom: '14px' }}>
                Upcoming Schedule
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {stats.upcomingGrouped.slice(0, 7).map((dayGroup) => (
                  <div
                    key={dayGroup.date}
                    style={{
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface)',
                      padding: '16px 18px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>
                          {dayGroup.dayLabel}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>
                          • {dayGroup.totalMinutes} min planned
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {dayGroup.tasks.map((task) => (
                        <TaskCard
                          key={task.taskId}
                          task={task}
                          compact
                          isFuture={true}
                          onToggleComplete={handleToggleTaskComplete}
                          onLaunch={handleLaunchTask}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CREATE / EDIT PLAN SETUP MODAL ── */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="planner-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsModalOpen(false);
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'calc(64px + 20px) 16px 20px 16px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="animate-fade-in-up"
            style={{
              width: '100%',
              maxWidth: '540px',
              maxHeight: 'min(640px, calc(100dvh - 90px))',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (Sticky / Locked at top) */}
            <div
              style={{
                padding: '18px 22px 14px',
                borderBottom: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px',
                flexShrink: 0,
              }}
            >
              <div>
                <h2
                  id="planner-modal-title"
                  style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: 0, letterSpacing: '-0.02em' }}
                >
                  {isEditing ? 'Update Study Plan' : 'Create Exam Study Plan'}
                </h2>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '3px 0 0', lineHeight: 1.4 }}>
                  {isEditing ? 'Adjust exam date, study days, or daily study time.' : 'Set up a focused preparation plan based on your study materials.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-subtle)',
                  fontSize: '22px',
                  lineHeight: '1',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ×
              </button>
            </div>

            {/* Modal Form Container */}
            <form
              onSubmit={handleSubmitPlan}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              {/* Scrollable Form Body Area */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {formError && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: 'var(--danger)',
                      fontSize: '12px',
                    }}
                  >
                    {formError}
                  </div>
                )}

                {/* Exam Name */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Exam Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Fundamentals Final Exam"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--text)',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Exam Date */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Exam Date
                  </label>
                  <input
                    type="date"
                    min={minDate}
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--text)',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Study Materials Checklist */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Select Study Materials
                  </label>
                  {sessions.length === 0 ? (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                      No documents uploaded yet. You can still create a plan and attach materials later.
                    </p>
                  ) : (
                    <div style={{ maxHeight: '130px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', padding: '6px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-2)' }}>
                      {sessions.map((s) => {
                        const sid = s.id || s.filename;
                        const isChecked = selectedSessionIds.includes(sid);
                        return (
                          <label
                            key={sid}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              backgroundColor: isChecked ? 'var(--surface)' : 'transparent',
                              cursor: 'pointer',
                              fontSize: '12px',
                              color: 'var(--text)',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleSession(sid)}
                            />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {s.filename || 'Untitled document'}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Daily Study Time */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Daily Study Time
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px' }}>
                    {DAILY_TIME_CHOICES.map((choice) => (
                      <button
                        key={choice.value}
                        type="button"
                        onClick={() => {
                          setDailyMinutes(choice.value);
                          setIsCustomMinutes(false);
                        }}
                        style={{
                          padding: '8px',
                          borderRadius: '6px',
                          border: !isCustomMinutes && dailyMinutes === choice.value ? '1px solid var(--accent)' : '1px solid var(--border)',
                          backgroundColor: !isCustomMinutes && dailyMinutes === choice.value ? 'var(--accent-dim)' : 'var(--surface-2)',
                          color: !isCustomMinutes && dailyMinutes === choice.value ? 'var(--accent)' : 'var(--text)',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Study Days Selector */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>
                    Study Days
                  </label>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'space-between' }}>
                    {STUDY_DAYS_DEFAULT.map((day) => {
                      const isSelected = selectedStudyDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleStudyDay(day)}
                          style={{
                            flex: 1,
                            padding: '6px 0',
                            borderRadius: '6px',
                            border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                            backgroundColor: isSelected ? 'var(--accent-dim)' : 'var(--surface-2)',
                            color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sticky Modal Footer Actions */}
              <div
                style={{
                  padding: '14px 22px',
                  borderTop: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  flexShrink: 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text-muted)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(255, 107, 44, 0.35)',
                  }}
                >
                  {isEditing ? 'Update Plan' : 'Create My Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Task Card Component for Today's and Upcoming tasks
 */
function TaskCard({ task, compact = false, onToggleComplete, onLaunch, isFuture = false }) {
  if (!task) return null;

  const todayStr = formatLocalISODate(new Date());
  const isFutureTask = isFuture || (task.date && task.date > todayStr);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'focus_review':
        return <Target size={14} color="#EF4444" />;
      case 'flashcards_due':
        return <Layers size={14} color="#10B981" />;
      case 'quiz_practice':
        return <BrainCircuit size={14} color="#6366F1" />;
      case 'mock_exam':
        return <Calendar size={14} color="var(--accent)" />;
      case 'key_concepts':
      default:
        return <FileText size={14} color="#FF6B2C" />;
    }
  };

  const getActionLabel = (type) => {
    switch (type) {
      case 'focus_review':
        return 'Start Practice';
      case 'flashcards_due':
        return 'Review Cards';
      case 'quiz_practice':
        return 'Practice Quiz';
      case 'mock_exam':
        return 'Take Mock Exam';
      case 'key_concepts':
      default:
        return 'Read Concepts';
    }
  };

  return (
    <div
      style={{
        padding: compact ? '10px 12px' : '14px 16px',
        borderRadius: '10px',
        border: '1px solid var(--border)',
        backgroundColor: task.completed ? 'var(--surface-2)' : 'var(--surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        opacity: task.completed ? 0.75 : 1,
        transition: 'all 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0, flex: 1 }}>
        {/* Checkbox toggle (Disabled for future incomplete tasks to prevent early fake completion) */}
        <button
          onClick={() => {
            if (!isFutureTask || task.completed) {
              onToggleComplete(task.taskId);
            }
          }}
          disabled={isFutureTask && !task.completed}
          aria-label={task.completed ? 'Mark incomplete' : isFutureTask ? 'Scheduled for future date' : 'Mark complete'}
          title={isFutureTask && !task.completed ? `Scheduled for ${task.date} — cannot complete early` : task.completed ? 'Mark incomplete' : 'Mark complete'}
          style={{
            background: 'none',
            border: 'none',
            cursor: isFutureTask && !task.completed ? 'default' : 'pointer',
            padding: 0,
            color: task.completed ? '#10B981' : isFutureTask ? 'var(--border)' : 'var(--text-subtle)',
            display: 'flex',
            alignItems: 'center',
            marginTop: '2px',
            opacity: isFutureTask && !task.completed ? 0.45 : 1,
          }}
        >
          {task.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </button>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', backgroundColor: 'var(--surface-2)', color: 'var(--text-muted)' }}>
              {task.durationMinutes} min
            </span>
            <span
              style={{
                fontSize: compact ? '12px' : '13px',
                fontWeight: 700,
                color: 'var(--text)',
                textDecoration: task.completed ? 'line-through' : 'none',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {task.title}
            </span>
          </div>

          {!compact && task.description && (
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0', lineHeight: 1.4 }}>
              {task.description}
            </p>
          )}

          {task.studySessionFilename && (
            <span style={{ fontSize: '10px', color: 'var(--text-subtle)', display: 'block', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {task.studySessionFilename}
            </span>
          )}
        </div>
      </div>

      {/* Action CTA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {!task.completed && (
          <button
            onClick={() => onLaunch(task)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: compact ? '4px 8px' : '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {getActionLabel(task.type)}
            <ArrowRight size={11} />
          </button>
        )}
      </div>
    </div>
  );
}
