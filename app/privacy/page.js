/**
 * app/privacy/page.js — Privacy Policy
 * Authentic, transparent privacy policy for StudyBuddy AI.
 */

import Link from 'next/link';
import { Shield, ArrowLeft, Lock, Database, EyeOff, Server } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — StudyBuddy AI',
  description: 'Learn how StudyBuddy AI processes notes in-memory and protects your academic data.',
};

export default function PrivacyPage() {
  return (
    <div className="page-transition">
      <div className="page-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 20px 80px' }}>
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
              padding: '4px 12px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--success)',
              marginBottom: '12px',
            }}
          >
            <Shield size={13} />
            <span>Data Transparency</span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 38px)',
              fontWeight: 900,
              color: 'var(--text)',
              letterSpacing: '-0.025em',
              marginBottom: '10px',
            }}
          >
            Privacy Policy
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
            Last updated: September 2026
          </p>
        </div>

        {/* Policy Content Sections */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            fontSize: '14px',
            lineHeight: 1.7,
            color: 'var(--text-muted)',
          }}
        >
          <section
            style={{
              padding: '24px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '12px' }}>
              1. In-Memory Document Processing
            </h2>
            <p style={{ margin: '0 0 12px' }}>
              When you upload a document (PDF, DOCX, TXT) to StudyBuddy AI, it is parsed strictly in-memory within the serverless processing environment.
            </p>
            <p style={{ margin: 0 }}>
              Uploaded source files are <strong>never stored on persistent disk drives or long-term file servers</strong>. Once the summarization and quiz generation cycle completes, the memory buffer is cleared.
            </p>
          </section>

          <section
            style={{
              padding: '24px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '12px' }}>
              2. Google Gemini AI Integration
            </h2>
            <p style={{ margin: '0 0 12px' }}>
              Extracted text excerpts are sent securely via TLS encryption to the Google Gemini API solely for the purpose of generating summaries, key takeaways, and revision questions.
            </p>
            <p style={{ margin: 0 }}>
              The data transmitted adheres to Google Cloud & Generative AI API enterprise terms. We do not use your proprietary notes or course materials to train foundation models.
            </p>
          </section>

          <section
            style={{
              padding: '24px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '12px' }}>
              3. User Accounts & Saved Summaries
            </h2>
            <p style={{ margin: '0 0 12px' }}>
              If you sign in with Firebase Authentication, your basic account profile (Name, Email, UID) is used to authenticate your session.
            </p>
            <p style={{ margin: 0 }}>
              Generated study history is retained in your private account workspace so you can revisit summaries. You can delete items from your history at any time.
            </p>
          </section>

          <section
            style={{
              padding: '24px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', marginTop: 0, marginBottom: '12px' }}>
              4. Security Measures
            </h2>
            <p style={{ margin: 0 }}>
              All interactions between your browser, our application, and backend services are encrypted using HTTPS/TLS. We implement industry best practices for API rate limiting, sanitization, and credential handling.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
