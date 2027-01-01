'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../components/AuthContext';
import FadeIn from '../../components/ui/FadeIn';
import { Briefcase, MapPin, Building2, CalendarDays, Plus, X, ExternalLink, Trash2 } from 'lucide-react';
import Link from 'next/link';

const FILTERS = [
  { label: 'All Jobs', value: 'all' },
  { label: 'Full-time', value: 'Full-time' },
  { label: 'Internships', value: 'Internship' },
  { label: 'Experienced Roles', value: 'Experienced Role' },
  { label: 'Referral Programs', value: 'Referral' },
];

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function OpportunitiesPage() {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    type: 'Full-time',
    description: '',
    apply_url: '',
  });

  const isAdmin = ['admin', 'superadmin'].includes(profile?.role || user?.user_metadata?.role);

  const fetchJobs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setJobs(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    if (activeFilter === 'all') return jobs;
    return jobs.filter((j) => j.type === activeFilter);
  }, [jobs, activeFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setErrorMsg('');

    const postedBy = profile?.full_name || user?.user_metadata?.full_name || user.email;
    const { error } = await supabase.from('opportunities').insert({
      user_id: user.id,
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim() || null,
      type: form.type,
      description: form.description.trim() || null,
      apply_url: form.apply_url.trim() || null,
      posted_by: postedBy,
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setForm({ title: '', company: '', location: '', type: 'Full-time', description: '', apply_url: '' });
    setShowPostModal(false);
    fetchJobs();
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this opportunity listing?')) return;
    const { error } = await supabase.from('opportunities').delete().eq('id', id);
    if (!error) {
      setJobs((prev) => prev.filter((j) => j.id !== id));
      if (selectedJob?.id === id) setSelectedJob(null);
    }
  };

  const formatApplyHref = (val) => {
    if (!val) return null;
    if (val.includes('@') && !val.startsWith('http') && !val.startsWith('mailto:')) {
      return `mailto:${val}`;
    }
    return val.startsWith('http') || val.startsWith('mailto:') ? val : `https://${val}`;
  };

  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Exclusive Opportunities</h1>
          <p>Find jobs, internships, and referrals posted exclusively by our alumni network.</p>
        </FadeIn>
      </section>

      <section className="section-padding bg-light">
        <FadeIn className="wrapper community-layout">
          <div className="community-sidebar">
            {user ? (
              <button
                onClick={() => setShowPostModal(true)}
                className="btn-primary"
                style={{ width: '100%', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Plus size={18} /> Post a Job
              </button>
            ) : (
              <Link
                href="/login"
                className="btn-primary"
                style={{ width: '100%', marginBottom: '2rem', display: 'block', textAlign: 'center', textDecoration: 'none' }}
              >
                Login to Post a Job
              </Link>
            )}

            <div className="sidebar-menu">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  className={activeFilter === f.value ? 'active' : ''}
                  onClick={() => setActiveFilter(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="jobs-grid">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="job-card" style={{ minHeight: '130px', background: '#fff', opacity: 0.7 }} />
              ))
            ) : filteredJobs.length === 0 ? (
              <div className="job-card" style={{ flexDirection: 'column', textAlign: 'center', padding: '3rem 2rem' }}>
                <Briefcase size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem', opacity: 0.6 }} />
                <h3 style={{ margin: '0 0 0.5rem', color: 'var(--accent-dark)' }}>No opportunities in this category yet</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  {user ? 'Be the first to share an opening with the SMVITM community.' : 'Sign in to post an internship, job, or referral.'}
                </p>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const applyHref = formatApplyHref(job.apply_url);
                const canDelete = user && (user.id === job.user_id || isAdmin);
                return (
                  <div key={job.id} className="job-card">
                    <div className="job-info">
                      <h3>{job.title}</h3>
                      <p style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Building2 size={16} /> {job.company}
                        </span>
                        {job.location && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '0.5rem' }}>
                            <MapPin size={16} /> {job.location}
                          </span>
                        )}
                      </p>
                      <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ background: 'var(--bg-light)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                          {job.type}
                        </span>
                        {job.posted_by && (
                          <span style={{ background: 'var(--bg-light)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                            Posted by {job.posted_by}
                          </span>
                        )}
                        <span className="text-muted" style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <CalendarDays size={14} /> {timeAgo(job.created_at)}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      {applyHref ? (
                        <a
                          href={applyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                        >
                          Apply Now <ExternalLink size={15} />
                        </a>
                      ) : (
                        <button onClick={() => setSelectedJob(job)} className="btn-secondary">
                          View Details
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(job.id)}
                          aria-label="Delete listing"
                          style={{ background: 'rgba(220,38,38,0.08)', color: '#dc2626', border: 'none', borderRadius: '10px', padding: '0.6rem', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </FadeIn>
      </section>

      {/* Post Opportunity Modal */}
      {showPostModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowPostModal(false); }}
        >
          <div style={{ background: 'white', borderRadius: '24px', maxWidth: '540px', width: '100%', padding: '2rem', position: 'relative', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}>
            <button
              onClick={() => setShowPostModal(false)}
              aria-label="Close"
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--bg-light)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>

            <h3 style={{ margin: '0 0 1.25rem', color: 'var(--accent-dark)' }}>Post an Opportunity</h3>

            {errorMsg && (
              <p style={{ color: '#dc2626', background: 'rgba(220,38,38,0.08)', padding: '0.75rem', borderRadius: '10px', fontSize: '0.88rem' }}>{errorMsg}</p>
            )}

            <form onSubmit={handleCreate} style={{ display: 'grid', gap: '1rem' }}>
              <input required placeholder="Job / Internship Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <input required placeholder="Company Name *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }} />
                <input placeholder="Location (e.g. Bengaluru / Remote)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }} />
              </div>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Experienced Role">Experienced Role</option>
                <option value="Referral">Referral</option>
              </select>
              <input placeholder="Application Link or Email (https://... or hr@company.com)" value={form.apply_url} onChange={(e) => setForm({ ...form, apply_url: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }} />
              <textarea rows={3} placeholder="Role description, eligibility, or referral instructions..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)', fontFamily: 'var(--font-body)' }} />
              <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%' }}>
                {submitting ? 'Publishing...' : 'Publish Opportunity'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal (when no apply_url) */}
      {selectedJob && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedJob(null); }}
        >
          <div style={{ background: 'white', borderRadius: '24px', maxWidth: '500px', width: '100%', padding: '2rem', position: 'relative' }}>
            <button onClick={() => setSelectedJob(null)} aria-label="Close" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--bg-light)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={18} />
            </button>
            <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-dark)' }}>{selectedJob.title}</h3>
            <p style={{ margin: '0 0 1rem', color: 'var(--primary-color)', fontWeight: 700 }}>{selectedJob.company} {selectedJob.location ? `• ${selectedJob.location}` : ''}</p>
            <p style={{ color: 'var(--text-body)', lineHeight: 1.6 }}>{selectedJob.description || 'No additional description provided.'}</p>
            {selectedJob.posted_by && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1rem' }}>Posted by {selectedJob.posted_by}</p>}
          </div>
        </div>
      )}
    </>
  );
}
