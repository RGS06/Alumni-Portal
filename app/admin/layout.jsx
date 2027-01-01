'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AdminRoute from '../../components/AdminRoute';
import { useAuth } from '../../components/AuthContext';
import './admin-m3.css';
import {
  LayoutDashboard, Users, BookOpen, MessageSquare,
  Image as ImageIcon, Inbox, Award, ArrowLeft, Menu, X, Shield, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Overview',        href: '/admin',             icon: LayoutDashboard },
  { label: 'Alumni Profiles', href: '/admin/alumni',      icon: Users },
  { label: 'Leadership',      href: '/admin/leadership',  icon: Award },
  { label: 'Yearbook',        href: '/admin/yearbook',    icon: BookOpen },
  { label: 'Spotlights',      href: '/admin/spotlights',  icon: ImageIcon },
  { label: 'Moderation',      href: '/admin/moderation',  icon: MessageSquare },
  { label: 'Media & Events',  href: '/admin/media',       icon: ImageIcon },
  { label: 'Submissions',     href: '/admin/submissions', icon: Inbox },
];

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, profile } = useAuth();

  const sidebarWidth = collapsed ? 80 : 260;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const main = document.querySelector('.main-content');
    if (main) main.style.paddingTop = '0';
    return () => {
      if (main) main.style.paddingTop = '';
    };
  }, []);

  const currentNav = NAV_ITEMS.find(
    (item) => pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href))
  ) || NAV_ITEMS[0];

  const displayName = profile?.full_name || user?.user_metadata?.full_name || 'Admin';
  const initials = displayName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <AdminRoute>
      <div className="admin-m3-shell">
        <div
          className={`m3-drawer-backdrop ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen(false)}
        />

        <aside className={`m3-drawer ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
          <div className="m3-drawer-header">
            {!collapsed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'var(--m3-primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Shield size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--m3-on-surface)', lineHeight: 1.1 }}>
                    SMVITMAA
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--m3-muted)', fontWeight: 600, letterSpacing: '0.04em' }}>
                    ADMIN CONSOLE
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="m3-icon-btn m3-desktop-collapse-btn"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen(false)}
              className="m3-icon-btn m3-mobile-menu-btn"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="m3-drawer-nav">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || (href !== '/admin' && pathname?.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  className={`m3-nav-item ${active ? 'active' : ''}`}
                >
                  <Icon size={19} style={{ flexShrink: 0 }} />
                  {!collapsed && <span>{label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="m3-drawer-footer">
            <Link
              href="/"
              className="m3-nav-item"
              title={collapsed ? 'Back to Portal' : undefined}
              style={{ color: 'var(--m3-muted)' }}
            >
              <ArrowLeft size={18} style={{ flexShrink: 0 }} />
              {!collapsed && <span>Back to Portal</span>}
            </Link>
          </div>
        </aside>

        <div className="m3-main-wrap" style={{ marginLeft: `${sidebarWidth}px` }}>
          <header className="m3-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                onClick={() => setMobileOpen(true)}
                className="m3-icon-btn m3-icon-btn-outlined m3-mobile-menu-btn"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </button>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--m3-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', lineHeight: 1 }}>
                  Admin Panel
                </span>
                <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--m3-on-surface)' }}>
                  {currentNav.label}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link href="/" className="m3-btn m3-btn-outlined m3-btn-sm">
                <ArrowLeft size={14} /> View Site
              </Link>
              <div
                title={displayName}
                style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'var(--m3-primary-container)', color: 'var(--m3-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.8rem', border: '1px solid rgba(123,20,54,0.2)',
                }}
              >
                {initials}
              </div>
            </div>
          </header>

          <main style={{ flex: 1 }}>
            {children}
          </main>
        </div>
      </div>
    </AdminRoute>
  );
}
