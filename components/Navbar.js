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
import { Sun, Moon, GraduationCap, LogOut, History, Sparkles, ChevronDown, LayoutDashboard, Shield } from 'lucide-react';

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
          {isAdmin && (
            <Link
              href="/admin"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                color: '#FF6B2C',
                backgroundColor: 'rgba(255, 107, 44, 0.12)',
                border: '1px solid rgba(255, 107, 44, 0.3)',
                transition: 'all 0.15s ease',
              }}
            >
              <Shield size={13} color="#FF6B2C" />
              Admin
            </Link>
          )}

          {user && (
            <Link
              href="/dashboard"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                color: pathname === '/dashboard' ? '#FF6B2C' : 'var(--text-muted)',
                backgroundColor: pathname === '/dashboard' ? 'rgba(255, 107, 44, 0.1)' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <LayoutDashboard size={14} />
              Dashboard
            </Link>
          )}

          <Link
            href="/history"
            className="hide-on-mobile"
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
              color: pathname === '/history' ? '#FF6B2C' : 'var(--text-muted)',
              backgroundColor: pathname === '/history' ? 'rgba(255, 107, 44, 0.1)' : 'transparent',
              transition: 'all 0.15s ease',
            }}
          >
            History
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'border-color 0.15s, color 0.15s',
            }}
          >
            {theme === 'dark' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
          </button>

          {/* User Account Button or Login Trigger */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 12px 4px 6px',
                  borderRadius: '20px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  cursor: 'pointer',
                  color: 'var(--text)',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                }}
              >
                {/* Guaranteed Crisp Student Initial Avatar */}
                {user.avatar && !imageError ? (
                  <img
                    src={user.avatar}
                    alt={displayName}
                    onError={() => setImageError(true)}
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(255, 107, 44, 0.3)',
                      flexShrink: 0,
                    }}
                  >
                    {initialLetter}
                  </div>
                )}
                <span style={{ fontSize: '13px', fontWeight: 600, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </span>
                <ChevronDown size={13} color="var(--text-subtle)" />
              </button>

              {/* User Dropdown */}
              {isDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '115%',
                    right: 0,
                    width: '210px',
                    borderRadius: '14px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
                    padding: '8px',
                    zIndex: 60,
                  }}
                >
                  <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', marginBottom: '6px' }}>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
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
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <LayoutDashboard size={14} color="#FF6B2C" />
                    My Workspace
                  </Link>

                  <Link
                    href="/history"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <History size={14} />
                    Notes History
                  </Link>

                  <Link
                    href="/admin"
                    onClick={() => setIsDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: '#FF6B2C',
                      fontWeight: 600,
                      textDecoration: 'none',
                      borderRadius: '6px',
                    }}
                  >
                    <Shield size={14} color="#FF6B2C" />
                    Admin Panel
                  </Link>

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
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      borderRadius: '6px',
                      textAlign: 'left',
                    }}
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={openAuth}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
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
                  padding: '7px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #FF6B2C 0%, #FF3D00 100%)',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(255, 107, 44, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 107, 44, 0.45)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 44, 0.3)';
                }}
              >
                <Sparkles size={13} />
                Get Started
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
