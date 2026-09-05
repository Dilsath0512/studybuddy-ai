/**
 * app/terms/page.js — Terms of Service
 * Transparent, clean terms of service and educational AI disclaimers for StudyBuddy AI.
 */

import Link from 'next/link';
import { Scale, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service — StudyBuddy AI',
  description: 'Understand terms of use and AI educational disclaimers for StudyBuddy AI.',
};

export default function TermsPage() {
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
            <Scale size={13} />
            <span>Usage Terms</span>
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
            Terms of Service
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-subtle)', margin: 0 }}>
            Last updated: September 2026
          </p>
        </div>

        {/* Terms Content */}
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
              1. Educational Use & Purpose
            </h2>
            <p style={{ margin: 0 }}>
              StudyBuddy AI is designed to assist students and learners by summarizing study materials and generating active-recall revision questions. The service is provided as a supplemental study aid.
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
              2. AI Content Disclaimer
            </h2>
            <p style={{ margin: '0 0 10px' }}>
              Summaries and quiz questions are generated automatically using AI models. While designed to be accurate and grounded in your uploaded text, AI outputs may occasionally contain errors or omissions.
            </p>
            <p style={{ margin: 0 }}>
              Always verify critical definitions, formulas, and syllabus requirements against your official course materials and primary textbooks.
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
              3. Acceptable Use
            </h2>
            <p style={{ margin: 0 }}>
              You agree to upload only study notes, lecture slides, and materials that you have the right to process. Supported formats include PDF, DOCX, and TXT files up to 10 MB.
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
              4. Service Availability
            </h2>
            <p style={{ margin: 0 }}>
              We strive to maintain high availability and reliability for the study platform. Features and rate limits may be adjusted to ensure fair usage and optimal performance for all users.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
