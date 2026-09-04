/**
 * Footer.js
 * Sleek, compact official SaaS footer.
 * Low vertical footprint, responsive, with essential legal & format support info.
 */

'use client';

import Link from 'next/link';
import {
  GraduationCap,
  Shield,
  FileCheck2,
  AlertCircle
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--surface)',
        color: 'var(--text-muted)',
        fontSize: '12px',
        position: 'relative',
        zIndex: 10,
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
      }}
    >
      <div
        style={{
          maxWidth: '1120px',
          margin: '0 auto',
          padding: '22px 20px 18px',
        }}
      >
        {/* ── Compact Multi-Column Row ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px 28px',
            marginBottom: '16px',
            alignItems: 'start',
          }}
        >
          {/* Brand & Mission Brief */}
          <div>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                textDecoration: 'none',
                marginBottom: '6px',
              }}
            >
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <GraduationCap size={14} strokeWidth={2.4} />
              </div>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: '15px',
                  color: 'var(--text)',
                  letterSpacing: '-0.02em',
                }}
              >
                Study<span style={{ color: '#FF6B2C' }}>Buddy</span> AI
              </span>
            </Link>
            <p
              style={{
                fontSize: '11px',
                color: 'var(--text-subtle)',
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              Intelligent academic companion synthesizing lecture notes into summaries and active recall quizzes.
            </p>
          </div>

          {/* Supported Formats */}
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text)',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Supported Formats
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FileCheck2 size={12} color="#FF6B2C" />
                <span>PDF, DOCX & TXT notes (up to 10 MB)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-subtle)' }}>
                <Shield size={11} color="var(--success)" />
                <span>Secure in-memory processing</span>
              </div>
            </div>
          </div>

          {/* Legal Links */}
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text)',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Legal & Privacy
            </span>
            <div style={{ display: 'flex', gap: '14px', fontSize: '11px' }}>
              <Link
                href="/privacy"
                style={{
                  color: 'var(--text-muted)',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FF6B2C')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                Privacy Policy
              </Link>
              <span>•</span>
              <Link
                href="/terms"
                style={{
                  color: 'var(--text-muted)',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#FF6B2C')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                Terms of Service
              </Link>
            </div>
          </div>

          {/* AI Assistance Disclaimer */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
              <AlertCircle size={12} color="#FF6B2C" />
              <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text)' }}>
                AI Disclaimer
              </span>
            </div>
            <p
              style={{
                fontSize: '10px',
                color: 'var(--text-subtle)',
                lineHeight: 1.45,
                margin: 0,
              }}
            >
              Summaries and quizzes are generated for study assistance. Please corroborate key formulas with course materials.
            </p>
          </div>
        </div>

        {/* ── Compact Bottom Bar ── */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '11px',
            color: 'var(--text-subtle)',
          }}
        >
          <span>© {currentYear} StudyBuddy AI · Powered by Google Gemini AI</span>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/privacy" style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>Privacy</Link>
            <span>•</span>
            <Link href="/terms" style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>Terms</Link>
            <span>•</span>
            <Link href="/dashboard" style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>Workspace</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
