'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../components/AuthContext';
import FadeIn from '../../components/ui/FadeIn';
import { Presentation, Users, GraduationCap, Calendar, CheckCircle2, Clock, XCircle, X, Send } from 'lucide-react';
import Link from 'next/link';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Science & Engineering',
  'Electrical & Electronics Engineering',
  'AI & Data Science',
  'AI & Machine Learning',
  'MBA',
  'MCA',
  'General / All Departments',
];

const SESSION_TYPES = ['Alumni Talk', 'Technical Workshop', 'Career Guidance', '1-on-1 Mentoring'];

export default function MentorshipPage() {
  const { user, profile } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    alumni_phone: '',
    target_department: DEPARTMENTS[0],
    session_type: SESSION_TYPES[0],
    topic: '',
    preferred_date: '',
    description: '',
  });

  const fetchMyRequests = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('session_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMyRequests(data);
    }
  }, [user]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setErrorMsg('');

    const alumniName = profile?.full_name || user?.user_metadata?.full_name || user.email;
    const alumniDept = profile?.department || user?.user_metadata?.department || null;
    const alumniBatch = profile?.batch || user?.user_metadata?.batch || null;

    const { error } = await supabase.from('session_requests').insert({
      user_id: user.id,
      alumni_name: alumniName,
      alumni_email: user.email,
      alumni_phone: form.alumni_phone.trim() || null,
      batch: alumniBatch ? String(alumniBatch) : null,
      department: alumniDept,
      target_department: form.target_department,
      session_type: form.session_type,
      topic: form.topic.trim(),
      preferred_date: form.preferred_date || null,
      description: form.description.trim() || null,
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setForm({
      alumni_phone: '',
      target_department: DEPARTMENTS[0],
      session_type: SESSION_TYPES[0],
      topic: '',
      preferred_date: '',
      description: '',
    });
    setSubmittedOk(true);
    fetchMyRequests();
  };

  const statusBadge = (status) => {
    if (status === 'approved') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(22,163,74,0.12)', color: '#15803d' }}>
          <CheckCircle2 size={14} /> Approved &amp; Sent to Coordinator
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(220,38,38,0.1)', color: '#dc2626' }}>
          <XCircle size={14} /> Declined
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, background: 'rgba(197,144,72,0.15)', color: '#a37639' }}>
        <Clock size={14} /> Pending Admin Approval
      </span>
    );
  };

  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Mentorship &amp; Alumni Talks</h1>
          <p>Bridge the gap between graduation and career success through guided mentorship and our flagship Alumni Talk series.</p>
        </FadeIn>
      </section>

      <section className="section-padding bg-light">
        <FadeIn className="wrapper">
          <div className="section-header">
            <h2>Institutional Engagement Practices</h2>
            <p>Our commitment to student growth is powered by direct alumni involvement through structured programs.</p>
          </div>

          <div className="access-grid" style={{ marginBottom: '4rem' }}>
            <div className="access-card">
              <div className="ac-icon" style={{ background: 'rgba(123, 20, 54, 0.1)', color: 'var(--primary-color)' }}><Presentation /></div>
              <h3>Alumni Talks Series</h3>
              <p style={{ textAlign: 'justify' }}>Our highly successful institutional practice. We regularly invite domain-expert alumni back to campus (or virtually) to conduct intensive technical and career-oriented sessions directly with current students.</p>
            </div>

            <div className="access-card">
              <div className="ac-icon" style={{ background: 'rgba(197, 144, 72, 0.1)', color: 'var(--secondary-color)' }}><Users /></div>
              <h3>Direct Student Engagement</h3>
              <p style={{ textAlign: 'justify' }}>Beyond formal talks, alumni are encouraged to participate in panel discussions, project evaluations, and one-on-one virtual mentoring sessions, heavily impacting the academic ecosystem.</p>
            </div>

            <div className="access-card">
              <div className="ac-icon" style={{ background: 'rgba(18, 33, 71, 0.1)', color: 'var(--accent-dark)' }}><GraduationCap /></div>
              <h3>1-on-1 Mentorship</h3>
              <p style={{ textAlign: 'justify' }}>Sign up to guide junior students or find a mentor in your industry. Get resume reviews, interview tips, and direct referrals from seniors who have walked your path.</p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="section-padding">
        <FadeIn className="wrapper align-center">
          <div className="mentorship-box" style={{ background: 'var(--white)', boxShadow: 'var(--shadow-lg)' }}>
            <h2 style={{ color: 'var(--primary-color)' }}>Shape the Next Generation</h2>
            <p style={{ textAlign: 'justify' }}>
              Guidance changes lives. Request to conduct an Alumni Talk, Technical Workshop, or Mentoring session for a specific department. Once approved by the Admin, your request is automatically routed to the respective Department Alumni Coordinator.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2.5rem', flexWrap: 'wrap' }}>
              <Link href="/directory" className="btn-outline large" style={{ textDecoration: 'none' }}>Find a Mentor</Link>
              {user ? (
                <button
                  onClick={() => { setSubmittedOk(false); setShowModal(true); }}
                  className="btn-primary large"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Send size={18} /> Request an Alumni Session
                </button>
              ) : (
                <Link href="/login" className="btn-primary large" style={{ textDecoration: 'none' }}>
                  Login to Request a Session
                </Link>
              )}
            </div>
          </div>

          {/* User's Submitted Session Requests */}
          {user && myRequests.length > 0 && (
            <div style={{ maxWidth: '820px', margin: '3rem auto 0', textAlign: 'left' }}>
              <h3 style={{ color: 'var(--accent-dark)', marginBottom: '1rem' }}>Your Session Requests</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {myRequests.map((req) => (
                  <div key={req.id} style={{ background: 'white', border: '1px solid var(--border-light)', borderRadius: '18px', padding: '1.25rem 1.5rem', boxShadow: 'var(--shadow-soft)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <strong style={{ fontSize: '1.05rem', color: 'var(--accent-dark)' }}>{req.topic}</strong>
                      {statusBadge(req.status)}
                    </div>
                    <p style={{ margin: '0 0 0.35rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {req.session_type} • Target Department: <strong>{req.target_department}</strong>
                      {req.preferred_date && <> • Preferred Date: {new Date(req.preferred_date).toLocaleDateString()}</>}
                    </p>
                    {req.description && (
                      <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: 'var(--text-body)' }}>{req.description}</p>
                    )}
                    {req.admin_notes && (
                      <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: 'var(--primary-color)', fontWeight: 600 }}>
                        Admin Note: {req.admin_notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </FadeIn>
      </section>

      {/* Request Session Modal */}
      {showModal && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div style={{ background: 'white', borderRadius: '24px', maxWidth: '560px', width: '100%', padding: '2rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button onClick={() => setShowModal(false)} aria-label="Close" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'var(--bg-light)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <X size={18} />
            </button>

            {submittedOk ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <CheckCircle2 size={48} style={{ color: '#16a34a', marginBottom: '1rem' }} />
                <h3 style={{ margin: '0 0 0.5rem', color: 'var(--accent-dark)' }}>Session Request Submitted!</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Your request has been sent to the Admin for approval. Once approved, an email notification will be sent to the respective Department Alumni Coordinator.
                </p>
                <button onClick={() => setShowModal(false)} className="btn-primary">Done</button>
              </div>
            ) : (
              <>
                <h3 style={{ margin: '0 0 0.4rem', color: 'var(--accent-dark)' }}>Request an Alumni Session</h3>
                <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Select the department you wish to address and share your proposed topic.
                </p>

                {errorMsg && (
                  <p style={{ color: '#dc2626', background: 'rgba(220,38,38,0.08)', padding: '0.75rem', borderRadius: '10px', fontSize: '0.88rem' }}>{errorMsg}</p>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Target Department *</label>
                    <select value={form.target_department} onChange={(e) => setForm({ ...form, target_department: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Session Type *</label>
                      <select value={form.session_type} onChange={(e) => setForm({ ...form, session_type: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)' }}>
                        {SESSION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Preferred Date</label>
                      <input type="date" value={form.preferred_date} onChange={(e) => setForm({ ...form, preferred_date: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)', boxSizing: 'border-box' }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Session Topic / Title *</label>
                    <input required placeholder="e.g. Career Paths in Cloud & DevOps" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)', boxSizing: 'border-box' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Contact Phone (Optional)</label>
                    <input placeholder="+91 9876543210" value={form.alumni_phone} onChange={(e) => setForm({ ...form, alumni_phone: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)', boxSizing: 'border-box' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--accent-dark)' }}>Session Outline / Notes</label>
                    <textarea rows={3} placeholder="Key takeaways, target semester, or mode (online/on-campus)..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--border-light)', fontFamily: 'var(--font-body)', boxSizing: 'border-box' }} />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%' }}>
                    {submitting ? 'Submitting...' : 'Submit for Admin Approval'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
