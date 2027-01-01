'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../components/AuthContext';
import {
  Users, MessageSquare, BookOpen, Trophy, Cake,
  Image as ImageIcon, Activity, ArrowUpRight, Inbox, Plus, Award
} from 'lucide-react';

function StatCard({ label, value, icon: Icon, color, bg, sub, href }) {
  return (
    <Link href={href} className="m3-card" style={{
      textDecoration: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      transition: 'transform 0.16s ease, box-shadow 0.16s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{
          width: '44px', height: '44px', borderRadius: '14px',
          background: bg, color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={21} />
        </div>
        <ArrowUpRight size={18} style={{ color: 'var(--m3-muted)' }} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '2rem', fontWeight: 800, color: 'var(--m3-on-surface)', lineHeight: 1.1 }}>
          {value ?? '—'}
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--m3-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </p>
        {sub && <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color, fontWeight: 600 }}>{sub}</p>}
      </div>
    </Link>
  );
}

function RecentRow({ name, role, dept, batch, created_at }) {
  const initials = name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  const ago = created_at ? (() => {
    const diff = (Date.now() - new Date(created_at)) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  })() : '';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 0',
      borderBottom: '1px solid var(--m3-outline)',
    }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '12px',
        background: 'var(--m3-primary-container)', color: 'var(--m3-primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.82rem', fontWeight: 800, flexShrink: 0,
      }}>
        {initials}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontWeight: 700, color: 'var(--m3-on-surface)', fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {name || 'Unnamed'}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--m3-muted)' }}>
          {dept || 'Department not set'} {batch ? `• Batch ${batch}` : ''}
        </p>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <span className="m3-chip m3-chip-primary">{role || 'alumni'}</span>
        <p style={{ margin: '4px 0 0', fontSize: '0.72rem', color: 'var(--m3-muted)' }}>{ago}</p>
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({});
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [
        { count: alumni },
        { count: posts },
        { count: hofCount },
        { data: bdData },
        { data: recentProfiles },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('posts').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_hall_of_fame', true),
        supabase.from('profiles').select('birthday').not('birthday', 'is', null),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(6),
      ]);

      const today = new Date();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const todayMD = `${mm}-${dd}`;
      const bdToday = (bdData || []).filter((p) => {
        if (!p.birthday) return false;
        const d = new Date(p.birthday);
        return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` === todayMD;
      }).length;

      setStats({ alumni, posts, hofCount, bdToday });
      setRecent(recentProfiles || []);
      setLoading(false);
    };
    fetchStats();
  }, []);

  const adminName = (profile?.full_name || user?.user_metadata?.full_name || 'Admin').split(' ')[0];

  return (
    <div className="m3-page">
      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">
            Welcome back, <span style={{ color: 'var(--m3-primary)' }}>{adminName}</span>
          </h1>
          <p className="m3-page-subtitle">
            Manage alumni profiles, yearbook batches, spotlights, media, and portal submissions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/admin/spotlights" className="m3-btn m3-btn-tonal">
            <Plus size={16} /> Add Spotlight
          </Link>
          <Link href="/admin/media" className="m3-btn m3-btn-filled">
            <Plus size={16} /> Upload Media
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Total Alumni" value={loading ? '...' : stats.alumni} icon={Users} color="#7B1436" bg="rgba(123,20,54,0.1)" href="/admin/alumni" />
        <StatCard label="Forum Posts" value={loading ? '...' : stats.posts} icon={MessageSquare} color="#122147" bg="rgba(18,33,71,0.08)" href="/admin/moderation" />
        <StatCard label="Hall of Fame" value={loading ? '...' : stats.hofCount} icon={Trophy} color="#a37639" bg="rgba(197,144,72,0.14)" href="/admin/alumni" />
        <StatCard label="Birthdays Today" value={loading ? '...' : stats.bdToday} icon={Cake} color="#ea580c" bg="rgba(234,88,12,0.1)" sub={stats.bdToday > 0 ? 'Celebrate today!' : ''} href="/admin/alumni" />
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Leadership', href: '/admin/leadership', icon: Award, desc: 'Coordinator & committee' },
          { label: 'Spotlights Manager', href: '/admin/spotlights', icon: ImageIcon, desc: 'Upload visits & educationists' },
          { label: 'Media & Events', href: '/admin/media', icon: BookOpen, desc: 'Gallery, news & documents' },
          { label: 'Submissions', href: '/admin/submissions', icon: Inbox, desc: 'Messages, giving & jobs' },
          { label: 'Yearbook Batches', href: '/admin/yearbook', icon: Users, desc: 'Excel import & batch entries' },
        ].map(({ label, href, icon: Icon, desc }) => (
          <Link key={href} href={href} className="m3-card-compact" style={{
            display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'var(--m3-surface-variant)', color: 'var(--m3-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Icon size={18} />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 700, color: 'var(--m3-on-surface)', fontSize: '0.9rem' }}>{label}</p>
              <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: 'var(--m3-muted)' }}>{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Signups */}
      <div className="m3-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--m3-on-surface)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} style={{ color: 'var(--m3-primary)' }} /> Recent Signups
          </h3>
          <Link href="/admin/alumni" className="m3-btn m3-btn-outlined m3-btn-sm">
            View All
          </Link>
        </div>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ height: '52px', background: 'var(--m3-surface-variant)', borderRadius: '10px', marginBottom: '8px' }} />
          ))
        ) : recent.length === 0 ? (
          <p style={{ color: 'var(--m3-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>No profiles yet.</p>
        ) : (
          recent.map((p) => <RecentRow key={p.id} {...p} />)
        )}
      </div>
    </div>
  );
}
