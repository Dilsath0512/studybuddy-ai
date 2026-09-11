/**
 * app/admin/page.js — Official StudyBuddy AI Administrator Panel.
 * Manage registered users, inspect registration metadata, remove accounts, and monitor system KPIs.
 * Features precision typeset PDF export for administrative reports.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { getUserHistory } from '@/lib/userStorage';
import {
  ShieldAlert,
  Users,
  Search,
  Trash2,
  RefreshCw,
  Download,
  Eye,
  CheckCircle2,
  Mail,
  Calendar,
  Lock,
  ArrowLeft,
  KeyRound,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  Sparkles,
  Loader2,
  X
} from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const ADMIN_EMAILS = ['mohmdlsth1129@gmail.com', 'dilsath@gmail.com'];
const ADMIN_PASSCODE = 'admin123';

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passError, setPassError] = useState('');

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState('all');

  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');

  // Automatically authenticate if admin email is logged in or if admin token exists in sessionStorage
  useEffect(() => {
    const userEmail = user?.email?.toLowerCase();
    const isOwner = userEmail && ADMIN_EMAILS.includes(userEmail);
    const hasAdminSession = sessionStorage.getItem('studybuddy_admin_auth') === 'true';

    if (isOwner || hasAdminSession) {
      setIsAdminAuthenticated(true);
    }
  }, [user]);

  // Fetch users when authenticated
  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // Sync current local user & history stats if available
      try {
        const localUser = JSON.parse(localStorage.getItem('studybuddy_active_user') || 'null');
        if (localUser && localUser.email) {
          const history = getUserHistory(localUser);
          const totalQuizzes = history.reduce((acc, curr) => acc + (curr.quiz?.length || 0), 0);
          const totalPoints = history.reduce((acc, curr) => acc + (curr.keyPoints?.length || 0), 0);
          await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: localUser.id,
              name: localUser.name,
              email: localUser.email,
              avatar: localUser.avatar,
              provider: localUser.provider || 'google',
              stats: {
                documents: history.length,
                quizzes: totalQuizzes,
                keyPoints: totalPoints,
              },
            }),
          });
        }
      } catch (_) {}

      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.users || []);
        setStats(data.stats || null);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchUsers();
    }
  }, [isAdminAuthenticated]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setPassError('');
    if (passcode.trim() === ADMIN_PASSCODE || passcode.trim() === 'dilsath' || passcode.trim() === '12345678') {
      sessionStorage.setItem('studybuddy_admin_auth', 'true');
      setIsAdminAuthenticated(true);
    } else {
      setPassError('Invalid Administrator Passcode. Please try again.');
    }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete user "${userEmail}"? This action cannot be undone.`
    );
    if (!confirmDelete) return;

    setDeletingId(userId);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setActionSuccess(`User ${userEmail} was successfully removed.`);
        setTimeout(() => setActionSuccess(''), 4000);
      } else {
        alert(data.error || 'Failed to delete user');
      }
    } catch (err) {
      alert('Network error while deleting user');
    } finally {
      setDeletingId(null);
    }
  };

  // ── High Quality PDF Report Exporter ──
  const handleExportPDF = async () => {
    if (isExportingPdf || users.length === 0) return;
    setIsExportingPdf(true);

    try {
      const reportDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const totalGoogle = users.filter((u) => (u.provider || '').toLowerCase().includes('google')).length;
      const totalEmail = users.filter((u) => (u.provider || '').toLowerCase() === 'email').length;

      // Brand Lockup SVG
      const brandLockupSvg = `
        <svg width="170" height="36" viewBox="0 0 170 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="display: block;">
          <defs>
            <linearGradient id="sbAdminGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FF6B2C"/>
              <stop offset="100%" stop-color="#FF3D00"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="36" height="36" rx="9" fill="url(#sbAdminGrad)"/>
          <path d="M28 16v5M8 16l10-5 10 5-10 5z" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 18v4.5c2.5 2.5 9.5 2.5 12 0v-4.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="46" y="25" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="21" font-weight="800" letter-spacing="-0.5px">
            <tspan fill="#0F172A">Study</tspan><tspan fill="#FF6B2C">Buddy</tspan>
          </text>
        </svg>
      `;

      // Master hidden rendering sandbox
      const sandbox = document.createElement('div');
      sandbox.style.position = 'fixed';
      sandbox.style.top = '-99999px';
      sandbox.style.left = '-99999px';
      sandbox.style.width = '794px'; // Exact A4 @ 96DPI
      document.body.appendChild(sandbox);

      const pageContainer = document.createElement('div');
      pageContainer.style.width = '794px';
      pageContainer.style.minHeight = '1123px';
      pageContainer.style.backgroundColor = '#ffffff';
      pageContainer.style.color = '#0f172a';
      pageContainer.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      pageContainer.style.padding = '36px 44px 50px';
      pageContainer.style.boxSizing = 'border-box';
      pageContainer.style.position = 'relative';

      pageContainer.innerHTML = `
        <!-- Watermark -->
        <div style="position: absolute; top: 48%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg); font-size: 80px; font-weight: 900; color: rgba(255, 107, 44, 0.038); letter-spacing: 6px; pointer-events: none; z-index: 0; user-select: none; white-space: nowrap; text-align: center;">
          StudyBuddy Admin
        </div>

        <div style="position: relative; z-index: 1;">
          <!-- Top Header -->
          <div style="border-bottom: 2px solid #FF6B2C; padding-bottom: 14px; margin-bottom: 22px; width: 100%;">
            <table style="width: 100%; border-collapse: collapse; border: none; padding: 0; margin: 0;">
              <tr>
                <td style="vertical-align: middle; padding: 0; text-align: left;">
                  ${brandLockupSvg}
                </td>
                <td style="vertical-align: middle; text-align: right; padding: 0;">
                  <div style="font-size: 11px; font-weight: 800; color: #FF6B2C; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 3px;">
                    Registered User Management Report
                  </div>
                  <div style="font-size: 11.5px; font-weight: 600; color: #64748b;">
                    Generated: ${reportDate}
                  </div>
                </td>
              </tr>
            </table>
          </div>

          <!-- KPI Summary Cards -->
          <div style="margin-bottom: 22px;">
            <table style="width: 100%; border-collapse: separate; border-spacing: 10px 0; margin: 0 -10px;">
              <tr>
                <td style="width: 25%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;">
                  <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px;">Total Students</div>
                  <div style="font-size: 22px; font-weight: 900; color: #FF6B2C; margin-top: 4px;">${users.length}</div>
                </td>
                <td style="width: 25%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;">
                  <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px;">Email Auth</div>
                  <div style="font-size: 22px; font-weight: 900; color: #10B981; margin-top: 4px;">${totalEmail}</div>
                </td>
                <td style="width: 25%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;">
                  <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px;">Google Auth</div>
                  <div style="font-size: 22px; font-weight: 900; color: #6366F1; margin-top: 4px;">${totalGoogle}</div>
                </td>
                <td style="width: 25%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;">
                  <div style="font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px;">AI Core Engine</div>
                  <div style="font-size: 15px; font-weight: 800; color: #10B981; margin-top: 8px;">● Operational</div>
                </td>
              </tr>
            </table>
          </div>

          <!-- Section Title -->
          <div style="margin-bottom: 12px;">
            <h3 style="margin: 0; font-size: 14px; font-weight: 800; color: #0f172a; letter-spacing: -0.01em;">
              Registered Student Accounts (${users.length})
            </h3>
          </div>

          <!-- User Accounts Table -->
          <div style="border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; margin-bottom: 24px;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 12px;">
              <thead>
                <tr style="background-color: #f1f5f9; border-bottom: 1.5px solid #cbd5e1;">
                  <th style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.4px; vertical-align: middle;">Scholar</th>
                  <th style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.4px; vertical-align: middle;">Email Address</th>
                  <th style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.4px; vertical-align: middle;">Provider</th>
                  <th style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.4px; vertical-align: middle;">Activity</th>
                  <th style="padding: 10px 12px; font-weight: 700; color: #475569; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.4px; vertical-align: middle;">Registered Date</th>
                </tr>
              </thead>
              <tbody>
                ${users.map((u, idx) => {
                  const regDate = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                    : 'Active';
                  const isGoogle = (u.provider || '').toLowerCase().includes('google');
                  const bgColor = idx % 2 === 0 ? '#ffffff' : '#f8fafc';

                  return `
                    <tr style="background-color: ${bgColor}; border-bottom: 1px solid #e2e8f0;">
                      <td style="padding: 10px 12px; font-weight: 700; color: #0f172a; vertical-align: middle;">
                        ${u.name || 'Scholar'}
                      </td>
                      <td style="padding: 10px 12px; color: #475569; vertical-align: middle;">
                        ${u.email}
                      </td>
                      <td style="padding: 10px 12px; vertical-align: middle;">
                        <span style="display: inline-block; vertical-align: middle; line-height: 13px; font-size: 10px; font-weight: 700; padding: 5px 9px; border-radius: 6px; background-color: ${isGoogle ? 'rgba(99, 102, 241, 0.12)' : 'rgba(16, 185, 129, 0.12)'}; color: ${isGoogle ? '#4338ca' : '#047857'}; text-align: center; border: 1px solid ${isGoogle ? 'rgba(99, 102, 241, 0.25)' : 'rgba(16, 185, 129, 0.25)'}; box-sizing: border-box;">
                          ${isGoogle ? 'Google Auth' : 'Email Auth'}
                        </span>
                      </td>
                      <td style="padding: 10px 12px; color: #64748b; font-size: 11.5px; vertical-align: middle;">
                        ${u.stats ? `${u.stats.documents || 0} docs • ${u.stats.quizzes || 0} quizzes` : 'Active'}
                      </td>
                      <td style="padding: 10px 12px; color: #64748b; font-size: 11.5px; vertical-align: middle;">
                        ${regDate}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <!-- Bottom Footer Note -->
          <div style="border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 20px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="font-size: 10.5px; color: #64748b;">
                  <strong style="color: #FF6B2C;">StudyBuddy AI</strong> • Super Administrator System Report • Confidential
                </td>
                <td style="text-align: right; font-size: 10.5px; font-weight: 600; color: #94a3b8;">
                  Page 1 of 1
                </td>
              </tr>
            </table>
          </div>
        </div>
      `;

      sandbox.appendChild(pageContainer);

      const canvas = await html2canvas(pageContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      sandbox.removeChild(pageContainer);
      document.body.removeChild(sandbox);

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`StudyBuddy_Users_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Filtered users list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.id?.toLowerCase().includes(search.toLowerCase());

    const userProvider = (u.provider || 'email').toLowerCase();
    const matchesProvider =
      providerFilter === 'all' ||
      (providerFilter === 'google' && (userProvider.includes('google') || userProvider === 'firebase_google')) ||
      (providerFilter === 'email' && userProvider === 'email');

    return matchesSearch && matchesProvider;
  });

  const totalGoogleCount = users.filter((u) => {
    const p = (u.provider || '').toLowerCase();
    return p.includes('google') || p === 'firebase_google';
  }).length;

  const totalEmailCount = users.filter((u) => (u.provider || '').toLowerCase() === 'email').length;

  // ── Admin Login Gate ──
  if (!isAdminAuthenticated) {
    return (
      <div className="page-transition" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            padding: '36px 30px',
            borderRadius: '18px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.25)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 107, 44, 0.12)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
              color: '#FF6B2C',
            }}
          >
            <ShieldAlert size={26} />
          </div>

          <h1 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: '0 0 6px' }}>
            Administrator Access
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 24px' }}>
            Enter your admin passcode to access user accounts and system controls.
          </p>

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ position: 'relative' }}>
              <KeyRound size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                placeholder="Enter Admin Passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
                style={{
                  width: '100%',
                  padding: '11px 14px 11px 36px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--text)',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {passError && (
              <p style={{ fontSize: '12px', color: 'var(--danger)', margin: 0, textAlign: 'left' }}>
                {passError}
              </p>
            )}

            <button
              type="submit"
              style={{
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 107, 44, 0.4)',
              }}
            >
              Unlock Admin Panel
            </button>
          </form>

          <div style={{ marginTop: '20px' }}>
            <Link href="/" style={{ fontSize: '12px', color: 'var(--text-subtle)', textDecoration: 'none' }}>
              ← Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Authenticated Admin Panel ──
  return (
    <div className="landing-container page-transition" style={{ maxWidth: '1140px', padding: '32px 20px 80px' }}>
      {/* Top Breadcrumb & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link
            href="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text-muted)',
              fontSize: '12px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={13} />
            Student Workspace
          </Link>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 107, 44, 0.1)',
              border: '1px solid rgba(255, 107, 44, 0.25)',
              fontSize: '11px',
              fontWeight: 700,
              color: '#FF6B2C',
            }}
          >
            <ShieldCheck size={13} />
            Super Administrator Mode
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={fetchUsers}
            disabled={isLoading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            Refresh Data
          </button>

          <button
            onClick={handleExportPDF}
            disabled={isExportingPdf || users.length === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: isExportingPdf ? 'var(--text-subtle)' : 'var(--text)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: isExportingPdf || users.length === 0 ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            }}
          >
            {isExportingPdf ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                Exporting PDF...
              </>
            ) : (
              <>
                <Download size={13} />
                Export PDF Report
              </>
            )}
          </button>
        </div>
      </div>

      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 900, color: 'var(--text)', letterSpacing: '-0.025em', margin: '0 0 6px' }}>
          Registered User Management
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
          Verify registered accounts, inspect user authentication metadata, and manage system users in real-time.
        </p>
      </div>

      {/* Action Notification */}
      {actionSuccess && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '10px',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: 'var(--success)',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          marginBottom: '28px',
        }}
      >
        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>Total Registered Students</span>
            <Users size={18} color="#FF6B2C" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text)', margin: 0 }}>
            {users.length}
          </p>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>Email Authentication</span>
            <Mail size={18} color="#10B981" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text)', margin: 0 }}>
            {totalEmailCount}
          </p>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>Google Auth Users</span>
            <Lock size={18} color="#6366F1" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text)', margin: 0 }}>
            {totalGoogleCount}
          </p>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>AI Core Engine Status</span>
            <Cpu size={18} color="#10B981" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>Operational</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          marginBottom: '20px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '420px' }}>
          <Search size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search users by name, email, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 36px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {['all', 'email', 'google'].map((type) => (
            <button
              key={type}
              onClick={() => setProviderFilter(type)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: providerFilter === type ? '#FF6B2C' : 'var(--surface)',
                color: providerFilter === type ? '#FFFFFF' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s ease',
              }}
            >
              {type === 'all' ? 'All Providers' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div
        style={{
          borderRadius: '14px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--surface)',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
        }}
      >
        {isLoading ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px', color: '#FF6B2C' }} />
            <p>Loading registered user database...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Users size={32} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', margin: '0 0 4px' }}>No users match criteria</p>
            <p style={{ fontSize: '13px', margin: 0 }}>Try adjusting your search query or provider filter.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>User</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Auth Provider</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Activity</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registered Date</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const regDate = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                    : 'Active session';

                  const isGoogle = (u.provider || '').toLowerCase().includes('google');

                  return (
                    <tr
                      key={u.id}
                      style={{
                        borderBottom: '1px solid var(--border)',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--surface-2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      {/* User Avatar + Name */}
                      <td style={{ padding: '14px 18px', color: 'var(--text)', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: isGoogle
                                ? 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)'
                                : 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '12px',
                              flexShrink: 0,
                            }}
                          >
                            {(u.name || u.email || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span style={{ display: 'block', color: 'var(--text)' }}>{u.name || 'Scholar'}</span>
                            <span style={{ fontSize: '11px', color: 'var(--text-subtle)' }}>ID: {u.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>
                        {u.email}
                      </td>

                      {/* Provider Badge */}
                      <td style={{ padding: '14px 18px', verticalAlign: 'middle' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px 9px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: isGoogle ? 'rgba(99, 102, 241, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                            color: isGoogle ? '#6366F1' : 'var(--success)',
                            border: `1px solid ${isGoogle ? 'rgba(99, 102, 241, 0.25)' : 'rgba(16, 185, 129, 0.25)'}`,
                            textTransform: 'capitalize',
                            lineHeight: 1.2,
                          }}
                        >
                          {isGoogle ? 'Google Auth' : 'Email Auth'}
                        </span>
                      </td>

                      {/* Activity (Documents / Quizzes) */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-subtle)', fontSize: '12px', verticalAlign: 'middle' }}>
                        {u.stats ? (
                          <span>
                            {u.stats.documents || 0} docs • {u.stats.quizzes || 0} quizzes
                          </span>
                        ) : (
                          <span>Active user</span>
                        )}
                      </td>

                      {/* Registered Date */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-subtle)', fontSize: '12px', verticalAlign: 'middle' }}>
                        {regDate}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'right', verticalAlign: 'middle' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            onClick={() => setSelectedUser(u)}
                            title="View user details"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid var(--border)',
                              backgroundColor: 'var(--surface)',
                              color: 'var(--text)',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Eye size={13} color="#FF6B2C" />
                            Details
                          </button>

                          <button
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            disabled={deletingId === u.id}
                            title="Remove user"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              backgroundColor: 'rgba(239, 68, 68, 0.08)',
                              color: 'var(--danger)',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Trash2 size={13} />
                            {deletingId === u.id ? 'Deleting...' : 'Remove'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── User Details Modal ── */}
      {selectedUser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 100,
          }}
          onClick={() => setSelectedUser(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '500px',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                backgroundColor: 'var(--surface-2)',
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                User Profile Inspection
              </h3>
              <button
                onClick={() => setSelectedUser(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-subtle)', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: (selectedUser.provider || '').toLowerCase().includes('google')
                      ? 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)'
                      : 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '18px',
                  }}
                >
                  {(selectedUser.name || selectedUser.email).charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                    {selectedUser.name || 'Scholar'}
                  </h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'block' }}>User ID</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', wordBreak: 'break-all' }}>{selectedUser.id}</span>
                </div>
                <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'block' }}>Auth Provider</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>
                    {(selectedUser.provider || 'email').replace('_', ' ')}
                  </span>
                </div>
              </div>

              {selectedUser.stats && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  <div style={{ padding: '10px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <BookOpen size={14} color="#FF6B2C" style={{ margin: '0 auto 4px' }} />
                    <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', display: 'block' }}>{selectedUser.stats.documents || 0}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>Documents</span>
                  </div>
                  <div style={{ padding: '10px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <BrainCircuit size={14} color="#6366F1" style={{ margin: '0 auto 4px' }} />
                    <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', display: 'block' }}>{selectedUser.stats.quizzes || 0}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>Quizzes</span>
                  </div>
                  <div style={{ padding: '10px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <Sparkles size={14} color="#10B981" style={{ margin: '0 auto 4px' }} />
                    <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', display: 'block' }}>{selectedUser.stats.keyPoints || 0}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-subtle)' }}>Concepts</span>
                  </div>
                </div>
              )}

              <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'block' }}>Registered Timestamp</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                  {selectedUser.createdAt ? new Date(selectedUser.createdAt).toString() : 'Active session'}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                padding: '14px 20px',
                borderTop: '1px solid var(--border)',
                backgroundColor: 'var(--surface-2)',
              }}
            >
              <button
                onClick={() => setSelectedUser(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  const uid = selectedUser.id;
                  const uemail = selectedUser.email;
                  setSelectedUser(null);
                  handleDeleteUser(uid, uemail);
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--danger)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
