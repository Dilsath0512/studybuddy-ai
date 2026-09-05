/**
 * app/privacy/page.js — Privacy Policy
 * Factual, transparent privacy policy for StudyBuddy AI.
 */

import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — StudyBuddy AI',
  description: 'Understand how StudyBuddy AI handles document processing and private study history.',
};

export default function PrivacyPage() {
  return (
    <div className="page-transition">
      <div className="page-container" style={{ maxWidth: '760px', margin: '0 auto', padding: '48px 20px 80px' }}>
        {/* Navigation Breadcrumb */}
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            color: 'var(--text-muted)',
            textDecoration: 'none',
            marginBottom: '24px',
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={14} />
          Back to Home
        </Link>

        {/* Page Header */}
        <div style={{ marginBottom: '36px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '9999px',
              backgroundColor: 'var(--accent-dim)',
              border: '1px solid var(--accent-border)',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--accent)',
              marginBottom: '12px',
            }}
          >
            <Shield size={13} />
            <span>Privacy & Data Handling</span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(26px, 4vw, 34px)',
              fontWeight: 800,
              color: 'var(--text)',
              letterSpacing: '-0.025em',
              marginBottom: '8px',
            }}
          >
            Privacy Policy
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-subtle)', margin: 0 }}>
            Last updated: September 2026
          </p>
        </div>

        {/* Policy Content Sections */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            fontSize: '14px',
            lineHeight: 1.7,
            color: 'var(--text-muted)',
          }}
        >
          <section
            style={{
              padding: '22px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '10px' }}>
              1. Temporary Document Processing
            </h2>
            <p style={{ margin: '0 0 10px' }}>
              Original uploaded files (PDF, DOCX, TXT) are processed temporarily in memory to extract readable text.
            </p>
            <p style={{ margin: 0 }}>
              Original source files are not retained as permanent uploaded documents on our servers. Once text extraction and AI analysis are complete, temporary buffers are discarded.
            </p>
          </section>

          <section
            style={{
              padding: '22px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '10px' }}>
              2. AI Synthesis & Generation
            </h2>
            <p style={{ margin: 0 }}>
              Extracted plain-text notes are sent to the Google Gemini API to generate structured summaries, key takeaways, and practice quiz questions based on the uploaded material.
            </p>
          </section>

          <section
            style={{
              padding: '22px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '10px' }}>
              3. Saved Study History & Account Data
            </h2>
            <p style={{ margin: '0 0 10px' }}>
              For signed-in users, generated study results such as summaries, key concepts, and quiz history may be stored in their private account so they can revisit previous study sessions.
            </p>
            <p style={{ margin: 0 }}>
              Users can manage and delete individual study sessions or clear their entire study history directly from the History page at any time.
            </p>
          </section>

          <section
            style={{
              padding: '22px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '10px' }}>
              4. Security
            </h2>
            <p style={{ margin: 0 }}>
              All network transmissions between your browser and StudyBuddy AI endpoints use secure HTTPS encryption. Authentication and session tokens are managed securely.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
