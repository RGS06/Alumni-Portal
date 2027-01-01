'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../components/AuthContext';
import FadeIn from '../../components/ui/FadeIn';
import { Search, MapPin, Building2, GraduationCap, Linkedin, Users, X, Award, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const DEFAULT_AVATARS = [
  '/avatars/avatar-1.jpg',
  '/avatars/avatar-2.jpg',
  '/avatars/avatar-3.jpg',
  '/avatars/avatar-4.jpg',
];

const PAGE_SIZE = 24;

function getDefaultAvatar(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return DEFAULT_AVATARS[hash % DEFAULT_AVATARS.length];
}

export default function DirectoryPage() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [selectedProfile, setSelectedProfile] = useState(null);

  useEffect(() => {
    const fetchDirectory = async () => {
      setLoading(true);
      const [profRes, ybRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .order('full_name', { ascending: true }),
        supabase
          .from('yearbook_entries')
          .select('*')
          .order('batch', { ascending: false })
          .order('full_name', { ascending: true })
          .limit(2000),
      ]);

      if (profRes.error) console.warn('Directory profiles fetch error:', profRes.error.message);
      if (ybRes.error) console.warn('Directory yearbook_entries fetch error:', ybRes.error.message);

      const merged = [];
      const seen = new Set();

      for (const p of profRes.data || []) {
        if (!p.full_name) continue;
        const key = `${p.full_name.trim().toLowerCase()}::${String(p.batch || '').trim()}`;
        seen.add(key);
        merged.push(p);
      }

      for (const y of ybRes.data || []) {
        if (!y.full_name) continue;
        const key = `${y.full_name.trim().toLowerCase()}::${String(y.batch || '').trim()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push({ ...y, role: 'alumni' });
      }

      setProfiles(merged);
      setLoading(false);
    };
    fetchDirectory();
  }, []);

  const batches = useMemo(() => {
    const set = new Set(profiles.map((p) => p.batch).filter(Boolean));
    return Array.from(set).sort((a, b) => String(b).localeCompare(String(a)));
  }, [profiles]);

  const departments = useMemo(() => {
    const set = new Set(profiles.map((p) => p.department).filter(Boolean));
    return Array.from(set).sort();
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (batchFilter !== 'all' && String(p.batch) !== batchFilter) return false;
      if (deptFilter !== 'all' && p.department !== deptFilter) return false;
      if (roleFilter !== 'all' && (p.role || 'alumni') !== roleFilter) return false;
      if (!q) return true;
      return (
        p.full_name?.toLowerCase().includes(q) ||
        p.company?.toLowerCase().includes(q) ||
        p.job_title?.toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q) ||
        p.department?.toLowerCase().includes(q) ||
        String(p.batch || '').toLowerCase().includes(q)
      );
    });
  }, [profiles, search, batchFilter, deptFilter, roleFilter]);

  useEffect(() => {
    setPage(0);
  }, [search, batchFilter, deptFilter, roleFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(
    () => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [filtered, page]
  );

  const resetFilters = () => {
    setSearch('');
    setBatchFilter('all');
    setDeptFilter('all');
    setRoleFilter('all');
    setPage(0);
  };

  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Alumni Directory</h1>
          <p>Find, connect, and collaborate with SMVITM peers across the globe.</p>
        </FadeIn>
      </section>

      <section className="section-padding wrapper">
        <FadeIn className="search-filters">
          <div className="search-bar">
            <Search size={20} style={{ position: 'absolute', left: '1.25rem', color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, company, role, or location..."
              style={{ width: '100%', padding: '1rem 1rem 1rem 3.5rem', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', outline: 'none' }}
            />
          </div>
          <div className="filters" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select aria-label="Batch" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b} value={String(b)}>Batch {b}</option>
              ))}
            </select>
            <select aria-label="Department" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select aria-label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Members</option>
              <option value="alumni">Alumni</option>
              <option value="faculty">Faculty</option>
              <option value="student">Students</option>
            </select>
          </div>
        </FadeIn>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
            {loading ? 'Loading directory...' : `Showing ${paginated.length} of ${filtered.length} matching (${profiles.length} total)`}
          </p>
          {(search || batchFilter !== 'all' || deptFilter !== 'all' || roleFilter !== 'all') && (
            <button onClick={resetFilters} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}>
              Reset Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="dir-grid mt-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="alumni-card" style={{ minHeight: '280px', background: '#f8fafc', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1.5rem', background: 'var(--bg-light)', borderRadius: '24px', marginTop: '2rem' }}>
            <Users size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.6 }} />
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--accent-dark)' }}>No matching members found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Try adjusting your search query or clearing the filters.</p>
            <button onClick={resetFilters} className="btn-primary">Show All Members</button>
          </div>
        ) : (
          <>
            <FadeIn className="dir-grid mt-6">
              {paginated.map((person) => {
                const avatarSrc = person.avatar_url || getDefaultAvatar(person.full_name);

                return (
                  <div key={person.id} className="alumni-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ position: 'relative', width: '96px', height: '96px', margin: '0 auto 1.25rem auto', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--secondary-color)', background: '#fff' }}>
                        <img
                          src={avatarSrc}
                          alt={person.full_name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transform: person.avatar_url ? 'none' : 'scale(1.32)',
                          }}
                        />
                        {person.is_hall_of_fame && (
                          <span title="Hall of Fame" style={{
                            position: 'absolute', bottom: 0, right: 0,
                            width: '28px', height: '28px', borderRadius: '50%',
                            background: 'var(--secondary-color)', color: 'white',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: '2px solid white',
                          }}>
                            <Award size={14} />
                          </span>
                        )}
                      </div>

                      <h4 style={{ marginBottom: '0.25rem' }}>{person.full_name}</h4>
                      <span className="role" style={{ textTransform: 'capitalize' }}>
                        {person.role || 'Alumni'}{person.batch ? ` • Batch of ${person.batch}` : ''}
                      </span>

                      {person.department && (
                        <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          <GraduationCap size={15} /> {person.department}
                        </p>
                      )}

                      {(person.job_title || person.company) && (
                        <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.35rem', color: 'var(--accent-dark)', fontSize: '0.88rem', fontWeight: 600 }}>
                          <Building2 size={15} /> {[person.job_title, person.company].filter(Boolean).join(' at ')}
                        </p>
                      )}

                      {person.location && (
                        <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.35rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          <MapPin size={15} /> {person.location}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                      <button
                        onClick={() => setSelectedProfile(person)}
                        className="btn-outline"
                        style={{ flex: 1, padding: '0.6rem 0.75rem', fontSize: '0.85rem' }}
                      >
                        View Profile
                      </button>
                      {person.linkedin_url ? (
                        <a
                          href={person.linkedin_url.startsWith('http') ? person.linkedin_url : `https://${person.linkedin_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.6rem 0.9rem', fontSize: '0.85rem', textDecoration: 'none' }}
                        >
                          <Linkedin size={15} /> Connect
                        </a>
                      ) : !user ? (
                        <Link
                          href="/login"
                          className="btn-primary"
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.6rem 0.9rem', fontSize: '0.85rem', textDecoration: 'none' }}
                        >
                          Connect
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </FadeIn>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2.5rem' }}>
                <button
                  onClick={() => { setPage((p) => Math.max(0, p - 1)); window.scrollTo({ top: 200, behavior: 'smooth' }); }}
                  disabled={page === 0}
                  className="btn-outline"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.6rem 1.2rem', opacity: page === 0 ? 0.5 : 1 }}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => { setPage((p) => Math.min(totalPages - 1, p + 1)); window.scrollTo({ top: 200, behavior: 'smooth' }); }}
                  disabled={page >= totalPages - 1}
                  className="btn-outline"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.6rem 1.2rem', opacity: page >= totalPages - 1 ? 0.5 : 1 }}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Profile Detail Modal */}
      {selectedProfile && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(6px)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedProfile(null); }}
        >
          <div style={{
            background: 'white', borderRadius: '24px', maxWidth: '520px', width: '100%',
            padding: '2rem', position: 'relative', boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
          }}>
            <button
              onClick={() => setSelectedProfile(null)}
              aria-label="Close"
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--bg-light)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--secondary-color)', flexShrink: 0 }}>
                <img
                  src={selectedProfile.avatar_url || getDefaultAvatar(selectedProfile.full_name)}
                  alt={selectedProfile.full_name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: selectedProfile.avatar_url ? 'none' : 'scale(1.32)',
                  }}
                />
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.35rem', color: 'var(--accent-dark)' }}>{selectedProfile.full_name}</h3>
                <p style={{ margin: 0, color: 'var(--primary-color)', fontWeight: 700, fontSize: '0.88rem', textTransform: 'capitalize' }}>
                  {selectedProfile.role || 'Alumni'} {selectedProfile.batch ? `• Batch of ${selectedProfile.batch}` : ''} {selectedProfile.department ? `• ${selectedProfile.department}` : ''}
                </p>
              </div>
            </div>

            {(selectedProfile.job_title || selectedProfile.company) && (
              <p style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 0.5rem', fontWeight: 600, color: 'var(--accent-dark)' }}>
                <Building2 size={16} /> {[selectedProfile.job_title, selectedProfile.company].filter(Boolean).join(' at ')}
              </p>
            )}
            {selectedProfile.location && (
              <p style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 1rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                <MapPin size={16} /> {selectedProfile.location}
              </p>
            )}
            {selectedProfile.bio && (
              <div style={{ background: 'var(--bg-light)', padding: '1rem', borderRadius: '14px', marginBottom: '1.25rem', fontSize: '0.92rem', color: 'var(--text-body)', lineHeight: 1.6 }}>
                {selectedProfile.bio}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {selectedProfile.linkedin_url && (
                <a
                  href={selectedProfile.linkedin_url.startsWith('http') ? selectedProfile.linkedin_url : `https://${selectedProfile.linkedin_url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
                >
                  <Linkedin size={16} /> Connect on LinkedIn
                </a>
              )}
              {selectedProfile.batch && (
                <Link
                  href={`/yearbook/${selectedProfile.batch}`}
                  className="btn-outline"
                  style={{ textDecoration: 'none' }}
                >
                  View Batch {selectedProfile.batch} Yearbook
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
