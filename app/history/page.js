/**
 * app/history/page.js — History page. Fully responsive.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Clock } from 'lucide-react';
import HistoryItem from '@/components/HistoryItem';

const STORAGE_KEY = 'studybuddy-history';

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState([]);
  const [search, setSearch]   = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); }
    catch { setHistory([]); }
    setMounted(true);
  }, []);

  const handleDelete = (id) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };
  const handleClearAll = () => {
    if (window.confirm('Clear all history?')) {
      setHistory([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const filtered = history.filter((item) =>
    item.filename?.toLowerCase().includes(search.toLowerCase()) ||
    item.summary?.toLowerCase().includes(search.toLowerCase())
  );

  if (!mounted) return null;

  return (
    <div className="page-container page-transition">

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: 'clamp(17px, 4vw, 20px)', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            History
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>
            {history.length} session{history.length !== 1 ? 's' : ''} · stored locally
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '13px', color: 'var(--text-subtle)', flexShrink: 0 }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-subtle)'}
          >
            Clear all
          </button>
        )}
      </div>

      {/* ── Search — uses .search-input class from globals.css ── */}
      {history.length > 0 && (
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <Search size={14} strokeWidth={1.75} color="var(--text-subtle)"
            style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename..."
            className="search-input"
            onFocus={(e)  => e.target.style.borderColor = 'var(--accent)'}
            onBlur={(e)   => e.target.style.borderColor = 'var(--border)'}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{
              position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              color: 'var(--text-subtle)', display: 'flex', alignItems: 'center',
            }}>
              <X size={13} strokeWidth={2} />
            </button>
          )}
        </div>
      )}

      {/* ── Content ── */}
      {history.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '10px',
            border: '1px solid var(--border)', backgroundColor: 'var(--surface)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
          }}>
            <Clock size={18} strokeWidth={1.75} color="var(--text-muted)" />
          </div>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>No study sessions yet</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '340px', margin: '0 auto 20px', lineHeight: 1.6 }}>
            Upload your first set of notes and StudyBuddy will keep your generated study sessions here.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              padding: '9px 18px', borderRadius: '8px', cursor: 'pointer',
              border: 'none', backgroundColor: 'var(--accent)', color: '#fff',
              fontSize: '13px', fontWeight: 600,
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
            }}
          >
            Start a Study Session
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
            No sessions match &quot;{search}&quot;
          </p>
          <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', color: 'var(--accent)' }}>
            Clear search
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map((item) => (
            <HistoryItem key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
