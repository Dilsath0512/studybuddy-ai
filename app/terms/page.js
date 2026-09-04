/**
 * app/terms/page.js — Terms of Service
 * Authentic, transparent terms of service for StudyBuddy AI.
 */

import Link from 'next/link';
import { FileText, ArrowLeft, AlertTriangle, BookOpen, CheckCircle, Scale } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service — StudyBuddy AI',
  description: 'Understand terms, conditions, and AI educational disclaimers for StudyBuddy AI.',
};

export default function TermsPage() {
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
              backgroundColor: 'rgba(255, 107, 44, 0.1)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              fontSize: '12px',
              fontWeight: 600,
              color: '#FF6B2C',
              marginBottom: '12px',
            }}
          >
            <Scale size={13} />
            <span>Usage Agreement</span>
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
            Terms of Service
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
            Last updated: September 2026
          </p>
        </div>

        {/* Terms Content */}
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
              1. Educational Use & Purpose
            </h2>
            <p style={{ margin: 0 }}>
              StudyBuddy AI is provided to assist students, researchers, and educators in organizing and revising study materials. The service is intended strictly as a supplemental learning aid to enhance comprehension and active recall.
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <AlertTriangle size={18} color="#FF6B2C" />
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                2. AI Accuracy & Limitations Disclaimer
              </h2>
            </div>
            <p style={{ margin: '0 0 12px' }}>
              Summaries, key takeaways, and quizzes are automatically synthesized using generative artificial intelligence (Google Gemini API).
            </p>
            <p style={{ margin: 0 }}>
              While we optimize prompts for high fidelity, AI models may occasionally produce approximations or incomplete interpretations. Users must verify all critical formulas, scientific claims, and exam definitions against primary textbook or syllabus sources.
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
              3. Acceptable Document Uploads
            </h2>
            <p style={{ margin: '0 0 12px' }}>
              Users agree to upload only documents they have lawful rights or permission to process (e.g. personal lecture notes, public study guides, coursework slides).
            </p>
            <p style={{ margin: 0 }}>
              Supported formats include PDF, DOCX, and TXT files up to 10 MB per processing request.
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
              4. Service Availability & Modifications
            </h2>
            <p style={{ margin: 0 }}>
              We continuously improve the platform features and reserve the right to modify or adjust rate limits to maintain optimal system performance and fair access for all students.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
