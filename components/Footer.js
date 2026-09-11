/**
 * components/Footer.js
 * Clean, simplified SaaS footer.
 */

'use client';

import Link from 'next/link';
import { GraduationCap, AlertCircle } from 'lucide-react';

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
          padding: '28px 20px 24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            marginBottom: '20px',
          }}
        >
          {/* Brand & Description */}
          <div style={{ maxWidth: '420px' }}>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                textDecoration: 'none',
                marginBottom: '8px',
              }}
            >
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--accent)',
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
                Study<span style={{ color: 'var(--accent)' }}>Buddy</span> AI
              </span>
            </Link>
            <p
              style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              AI-powered study tools for summarizing notes, understanding key concepts and practicing active recall.
            </p>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Platform
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <Link href="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Workspace
                </Link>
                <Link href="/progress" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Progress
                </Link>
                <Link href="/planner" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Planner
                </Link>
                <Link href="/history" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  History
                </Link>
              </div>
            </div>

            <div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Legal
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <Link href="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Privacy
                </Link>
                <Link href="/terms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* AI Disclaimer & Copyright */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '11px',
            color: 'var(--text-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', maxWidth: '680px' }}>
            <AlertCircle size={13} color="var(--accent)" style={{ flexShrink: 0 }} />
            <span>AI-generated study material may contain errors. Verify important information using your course materials.</span>
          </div>
          <span>© {currentYear} StudyBuddy AI</span>
        </div>
      </div>
    </footer>
  );
}
