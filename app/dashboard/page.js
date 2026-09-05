/**
 * app/dashboard/page.js
 * Professional Student Workspace / Dashboard.
 * Dedicated upload area, quick statistics, and recent notes drawer.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import FileUpload from '@/components/FileUpload';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import {
  FileText,
  BrainCircuit,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  BookOpen,
  Plus,
  History,
  CheckCircle2,
  Lock
} from 'lucide-react';
import Link from 'next/link';

const STORAGE_KEY = 'studybuddy-history';

export default function DashboardPage() {
  const router = useRouter();
  const { user, openAuth, mounted } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setHistory(stored);
    } catch (_) {
      setHistory([]);
    }
  }, []);

  const handleUploadStart = (filename) => {
    setError('');
    setUploadingFileName(filename || 'Study Document');
    setIsLoading(true);
  };

  const handleUploadComplete = (data) => {
    sessionStorage.setItem('studyResult', JSON.stringify(data));
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const newEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        filename: data.filename,
        fileType: data.fileType,
        documentText: data.documentText,
        pages: data.pages,
        summary: data.summary,
        keyPoints: data.keyPoints,
        flashcards: data.flashcards || [],
        quiz: data.quiz,
        chatHistory: [],
      };
      stored.unshift(newEntry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored.slice(0, 50)));
      setHistory(stored);
    } catch (_) {}
    setIsLoading(false);
    router.push('/study');
  };

  const handleError = (msg) => {
    setIsLoading(false);
    setError(msg);
  };

  const openPastSession = (item) => {
    sessionStorage.setItem('studyResult', JSON.stringify(item));
    router.push('/study');
  };

  // If page loaded and user is not logged in, show student friendly login prompt
  if (mounted && !user) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 20px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(255, 107, 44, 0.35)',
          }}
        >
          <Lock size={26} color="#FFFFFF" />
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px' }}>
          Student Dashboard Access
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 24px' }}>
          Please sign in to access your personal AI study workspace, upload notes, and track your active recall quizzes.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={openAuth}
            style={{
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
            Sign In / Create Account
          </button>

          <Link
            href="/"
            style={{
              padding: '12px 22px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '14px',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            ← Back to Landing Page
          </Link>
        </div>
      </div>
    );
  }

  const totalQuizzes = history.reduce((acc, curr) => acc + (curr.quiz?.length || 0), 0);
  const totalPoints = history.reduce((acc, curr) => acc + (curr.keyPoints?.length || 0), 0);

  const greetingTitle = user?.name
    ? `Welcome back, ${user.name.split(' ')[0]}`
    : user
    ? `Welcome back, Student`
    : 'Your Study Workspace';

  return (
    <div className="landing-container page-transition" style={{ maxWidth: '960px', padding: '36px 20px 80px' }}>
      {/* ── Welcome Header ── */}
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
              Study Workspace
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 3.5vw, 28px)', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', margin: 0 }}>
            {greetingTitle}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Upload lecture notes, textbooks or study material to generate instant summaries and active recall quizzes.
          </p>
        </div>

        <Link
          href="/history"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text)',
            fontSize: '13px',
            fontWeight: 500,
            textDecoration: 'none',
            transition: 'border-color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        >
          <History size={14} color="var(--accent)" />
          View History ({history.length})
        </Link>
      </div>

      {/* ── Compact Statistics Grid ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '28px',
        }}
        className="animate-fade-in-up"
      >
        {[
          { icon: BookOpen, label: 'Processed Documents', value: history.length, color: 'var(--accent)' },
          { icon: BrainCircuit, label: 'Quiz Questions', value: totalQuizzes, color: '#6366F1' },
          { icon: Sparkles, label: 'Key Concepts', value: totalPoints, color: '#10B981' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div
            key={label}
            style={{
              padding: '16px 18px',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={16} color={color} strokeWidth={2} />
            </div>
            <div>
              <p style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', margin: 0, lineHeight: 1.2 }}>
                {value}
              </p>
              <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: 0 }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main Upload Card ── */}
      <div
        className="upload-card animate-fade-in-up"
        style={{
          padding: '32px 28px',
          marginBottom: '36px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
          </div>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
              New Study Session
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              Upload your PDF, DOCX, or TXT notes (Max 10 MB)
            </p>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton fileName={uploadingFileName} />
        ) : (
          <FileUpload
            onUploadStart={handleUploadStart}
            onUploadComplete={handleUploadComplete}
            onError={handleError}
            isLoading={isLoading}
          />
        )}

        {/* Error notification */}
        {error && (
          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(239,68,68,0.3)',
              backgroundColor: 'rgba(239,68,68,0.08)',
            }}
          >
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--danger)', margin: 0 }}>
                Processing Error
              </p>
              <p style={{ fontSize: '12px', color: '#FCA5A5', margin: '2px 0 0' }}>{error}</p>
            </div>
            <button
              onClick={() => setError('')}
              style={{ background: 'none', border: 'none', color: '#FCA5A5', fontSize: '16px', cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* ── Recent Study Sessions (Quick History Drawer) ── */}
      {history.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
              Recent Documents
            </h3>
            <Link href="/history" style={{ fontSize: '12px', color: '#FF6B2C', fontWeight: 600, textDecoration: 'none' }}>
              See all ({history.length}) →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => openPastSession(item)}
                style={{
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, transform 0.15s ease',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--surface-2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FileText size={16} color="var(--text-muted)" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.filename || 'Untitled document'}
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: '2px 0 0' }}>
                      {item.keyPoints?.length || 0} key points • {item.quiz?.length || 0} quiz questions
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FF6B2C', fontSize: '12px', fontWeight: 600 }}>
                  <span>Open</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
