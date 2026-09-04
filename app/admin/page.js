/**
 * app/admin/page.js — Official StudyBuddy AI Administrator Panel.
 * Manage registered users, inspect registration metadata, remove accounts, and monitor system KPIs.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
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
  X
} from 'lucide-react';
import Link from 'next/link';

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

  const handleExportCSV = () => {
    if (!users.length) return;
    const headers = ['ID', 'Name', 'Email', 'Provider', 'CreatedAt'];
    const rows = users.map((u) => [
      u.id,
      `"${u.name || ''}"`,
      `"${u.email || ''}"`,
      u.provider || 'email',
      `"${u.createdAt || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `studybuddy_users_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered users list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.id?.toLowerCase().includes(search.toLowerCase());

    const matchesProvider = providerFilter === 'all' || u.provider === providerFilter;

    return matchesSearch && matchesProvider;
  });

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
            onClick={handleExportCSV}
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
            <Download size={13} />
            Export CSV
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
            {stats?.totalUsers ?? users.length}
          </p>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>Email Authentication</span>
            <Mail size={18} color="#10B981" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text)', margin: 0 }}>
            {stats?.emailUsers ?? users.filter((u) => u.provider === 'email').length}
          </p>
        </div>

        <div style={{ padding: '18px 20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-subtle)', fontWeight: 600 }}>Google Auth Users</span>
            <Lock size={18} color="#6366F1" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 900, color: 'var(--text)', margin: 0 }}>
            {stats?.googleUsers ?? users.filter((u) => u.provider === 'google').length}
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
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registered Date</th>
                  <th style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--text-subtle)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const regDate = u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                    : 'Earlier session';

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
                              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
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
                      <td style={{ padding: '14px 18px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: u.provider === 'google' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                            color: u.provider === 'google' ? '#6366F1' : 'var(--success)',
                            border: `1px solid ${u.provider === 'google' ? 'rgba(99, 102, 241, 0.25)' : 'rgba(16, 185, 129, 0.25)'}`,
                            textTransform: 'capitalize',
                          }}
                        >
                          {u.provider || 'email'}
                        </span>
                      </td>

                      {/* Registered Date */}
                      <td style={{ padding: '14px 18px', color: 'var(--text-subtle)', fontSize: '12px' }}>
                        {regDate}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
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
                    background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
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
                  <span style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'block' }}>Provider</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', textTransform: 'capitalize' }}>{selectedUser.provider || 'email'}</span>
                </div>
              </div>

              <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-subtle)', display: 'block' }}>Registered Timestamp</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                  {selectedUser.createdAt ? new Date(selectedUser.createdAt).toString() : 'Not recorded'}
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
