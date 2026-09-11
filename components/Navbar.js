/**
 * Navbar.js — Studley-style top navigation bar.
 * Clean, guaranteed student avatar rendering, dashboard quick link, and instant sign out.
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';
import { useAuth } from '@/components/AuthContext';
import { Sun, Moon, GraduationCap, LogOut, History, Sparkles, ChevronDown, LayoutDashboard, Shield, TrendingUp, Calendar } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, openAuth, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const initialLetter = (user?.name || user?.email || 'Student')
    .trim()
    .charAt(0)
    .toUpperCase();

  const displayName = user?.name
    ? user.name.split(' ')[0]
    : user?.email?.split('@')[0] || 'Student';

  const isAdmin =
    user?.email?.toLowerCase() === 'mohmdlsth1129@gmail.com' ||
    user?.email?.toLowerCase() === 'dilsath@gmail.com';

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
      }}
    >
      <div className="nav-inner" style={{ height: '64px' }}>
        {/* Brand Logo */}
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 14px rgba(255, 107, 44, 0.35)',
            }}
          >
            <GraduationCap size={19} color="#FFFFFF" strokeWidth={2.4} />
          </div>
          <span
            className="logo-text"
            style={{
              fontWeight: 800,
              fontSize: '17px',
              color: 'var(--text)',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            Study<span style={{ color: '#FF6B2C' }}>Buddy</span>
          </span>
        </Link>

        {/* Center/Right Nav links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link
            href="/"
            className="hide-on-mobile"
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
              color: pathname === '/' ? 'var(--accent)' : 'var(--text-muted)',
              backgroundColor: pathname === '/' ? 'var(--accent-dim)' : 'transparent',
              transition: 'all 0.15s ease',
            }}
          >
            Home
          </Link>

          <Link
            href="/dashboard"
            className="hide-on-mobile"
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
              color: pathname === '/dashboard' ? 'var(--accent)' : 'var(--text-muted)',
              backgroundColor: pathname === '/dashboard' ? 'var(--accent-dim)' : 'transparent',
              transition: 'all 0.15s ease',
            }}
          >
            Workspace
          </Link>

          {user && (
            <>
              <Link
                href="/progress"
                className="hide-on-mobile"
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: pathname === '/progress' ? 'var(--accent)' : 'var(--text-muted)',
                  backgroundColor: pathname === '/progress' ? 'var(--accent-dim)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                Progress
              </Link>

              <Link
                href="/planner"
                className="hide-on-mobile"
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: pathname === '/planner' ? 'var(--accent)' : 'var(--text-muted)',
                  backgroundColor: pathname === '/planner' ? 'var(--accent-dim)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                Planner
              </Link>

              <Link
                href="/history"
                className="hide-on-mobile"
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: pathname === '/history' ? 'var(--accent)' : 'var(--text-muted)',
                  backgroundColor: pathname === '/history' ? 'var(--accent-dim)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                History
              </Link>
            </>
          )}

          {isAdmin && (
            <Link
              href="/admin"
              className="hide-on-mobile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                textDecoration: 'none',
                color: 'var(--accent)',
                backgroundColor: 'var(--accent-dim)',
                border: '1px solid var(--accent-border)',
                transition: 'all 0.15s ease',
              }}
            >
              <Shield size={13} />
              Admin
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              marginLeft: '4px',
              transition: 'border-color 0.15s, color 0.15s',
            }}
          >
            {theme === 'dark' ? <Sun size={14} strokeWidth={1.75} /> : <Moon size={14} strokeWidth={1.75} />}
          </button>

          {/* User Account Button or Login Trigger */}
          {user ? (
            <div style={{ position: 'relative', marginLeft: '4px' }}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 10px 4px 6px',
                  borderRadius: '20px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  cursor: 'pointer',
                  color: 'var(--text)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                }}
              >
                {user.avatar && !imageError ? (
                  <img
                    src={user.avatar}
                    alt={displayName}
                    onError={() => setImageError(true)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent)',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {initialLetter}
                  </div>
                )}
                <span style={{ fontSize: '13px', fontWeight: 600, maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </span>
                <ChevronDown size={12} color="var(--text-subtle)" />
              </button>

              {/* User Dropdown */}
              {isDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '120%',
                    right: 0,
                    width: '200px',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    padding: '6px',
                    zIndex: 60,
                  }}
                >
                  <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', marginBottom: '4px' }}>
                    <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                      {user.name || 'Student'}
                    </p>
                    <p style={{ fontSize: '11px', color: 'var(--text-subtle)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      fontSize: '12px',
                      color: 'var(--text)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <LayoutDashboard size={13} color="var(--accent)" />
                    Workspace
                  </Link>

                  <Link
                    href="/progress"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      fontSize: '12px',
                      color: 'var(--text)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <TrendingUp size={13} color="var(--accent)" />
                    Progress
                  </Link>

                  <Link
                    href="/planner"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      fontSize: '12px',
                      color: 'var(--text)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <Calendar size={13} color="var(--accent)" />
                    Planner
                  </Link>

                  <Link
                    href="/history"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 10px',
                      fontSize: '12px',
                      color: 'var(--text)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <History size={13} />
                    History
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '7px 10px',
                        fontSize: '12px',
                        color: 'var(--accent)',
                        fontWeight: 600,
                        textDecoration: 'none',
                        borderRadius: '6px',
                      }}
                    >
                      <Shield size={13} color="var(--accent)" />
                      Admin Panel
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      logout();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '7px 10px',
                      fontSize: '12px',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      borderRadius: '6px',
                      textAlign: 'left',
                      marginTop: '2px',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <LogOut size={13} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '4px' }}>
              <button
                onClick={openAuth}
                className="hide-on-mobile"
                style={{
                  padding: '6px 13px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                Sign In
              </button>
              <button
                onClick={openAuth}
                className="btn-get-started"
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'background-color 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
              >
                Get Started
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
