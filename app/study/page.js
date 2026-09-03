/**
 * app/study/page.js — Results page. Fully responsive.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, ListChecks, BrainCircuit, ArrowLeft, Plus } from 'lucide-react';
import SummaryCard    from '@/components/SummaryCard';
import KeyPointsList  from '@/components/KeyPointsList';
import QuizCard       from '@/components/QuizCard';
import DownloadButton from '@/components/DownloadButton';

const TABS = [
  { id: 'summary',   label: 'Summary',    Icon: FileText     },
  { id: 'keypoints', label: 'Key Points', Icon: ListChecks   },
  { id: 'quiz',      label: 'Quiz',       Icon: BrainCircuit },
];

export default function StudyPage() {
  const router = useRouter();
  const [result, setResult]       = useState(null);
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    const stored = sessionStorage.getItem('studyResult');
    if (!stored) { router.replace('/'); return; }
    try { setResult(JSON.parse(stored)); }
    catch { router.replace('/'); }
  }, [router]);

  if (!result) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '12px' }}>
        <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    /* .page-container handles mobile/desktop padding */
    <div className="page-container page-transition">

      {/* ── Header ── */}
      {/* .page-header wraps on mobile via flex-wrap */}
      <div className="page-header">
        <div>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px',
            }}
          >
            <ArrowLeft size={13} strokeWidth={2} />
            Back to Workspace
          </button>
          <h1 style={{ fontSize: 'clamp(17px, 4vw, 20px)', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '3px' }}>
            Study session
          </h1>
          {result.filename && (
            <p style={{ fontSize: '12px', color: 'var(--text-subtle)', wordBreak: 'break-all' }}>{result.filename}</p>
          )}
        </div>
        <DownloadButton filename={result.filename} summary={result.summary} keyPoints={result.keyPoints} />
      </div>

      {/* ── Tab bar — horizontally scrollable on mobile ── */}
      {/* .tab-bar defined in globals.css with overflow-x: auto */}
      <div className="tab-bar">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 14px', whiteSpace: 'nowrap',
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: active ? 600 : 400,
                color: active ? 'var(--text)' : 'var(--text-muted)',
                borderBottom: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
                marginBottom: '-1px', flexShrink: 0,
                transition: 'color 0.15s',
              }}
            >
              <Icon size={14} strokeWidth={active ? 2 : 1.75} color={active ? 'var(--accent)' : 'var(--text-subtle)'} />
              {label}
            </button>
          );
        })}
      </div>

      {/* ── Tab content ── */}
      {/* .result-card gives responsive padding */}
      <div className="result-card">
        {activeTab === 'summary'   && <SummaryCard   summary={result.summary} filename={result.filename} />}
        {activeTab === 'keypoints' && <KeyPointsList keyPoints={result.keyPoints} />}
        {activeTab === 'quiz'      && <QuizCard      quiz={result.quiz} />}
      </div>

      {/* ── Footer ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <button
          onClick={() => router.push('/history')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '13px', color: 'var(--text-muted)' }}
        >
          View history
        </button>
        <button
          onClick={() => { sessionStorage.removeItem('studyResult'); router.push('/dashboard'); }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '9px 16px', borderRadius: '8px', cursor: 'pointer',
            border: 'none', backgroundColor: 'var(--accent)', color: '#fff',
            fontSize: '13px', fontWeight: 600,
          }}
        >
          <Plus size={14} strokeWidth={2.5} />
          New upload
        </button>
      </div>
    </div>
  );
}
