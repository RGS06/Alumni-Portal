'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { useAuth } from '../../../components/AuthContext';
import {
  Mail, HandCoins, Briefcase, Trash2, Calendar,
  Presentation, CheckCircle2, XCircle, Send, Settings, Save, X
} from 'lucide-react';

export default function AdminSubmissionsPage() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState('sessions');
  const [sessions, setSessions] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [messages, setMessages] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [mailtoPrompt, setMailtoPrompt] = useState(null);
  const [savingCoordId, setSavingCoordId] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [sRes, dcRes, mRes, cRes, oRes] = await Promise.all([
      supabase.from('session_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('department_coordinators').select('*').order('department', { ascending: true }),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('contributions').select('*').order('created_at', { ascending: false }),
      supabase.from('opportunities').select('*').order('created_at', { ascending: false }),
    ]);

    setSessions(sRes.data || []);
    setCoordinators(dcRes.data || []);
    setMessages(mRes.data || []);
    setContributions(cRes.data || []);
    setOpportunities(oRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSessionAction = async (requestId, action) => {
    if (!session?.access_token) {
      showToast('Session expired. Please refresh.');
      return;
    }
    setProcessingId(requestId);
    try {
      const res = await fetch('/api/sessions/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');

      if (action === 'approve') {
        if (data.emailSent) {
          showToast(`Approved & emailed ${data.coordinatorEmail}`);
        } else {
          showToast('Session approved');
          setMailtoPrompt({
            coordinatorName: data.coordinatorName,
            coordinatorEmail: data.coordinatorEmail,
            mailtoUrl: data.mailtoUrl,
          });
        }
      } else {
        showToast('Session request declined');
      }
      fetchAll();
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteSession = async (id) => {
    if (!confirm('Delete this session request?')) return;
    const { error } = await supabase.from('session_requests').delete().eq('id', id);
    if (!error) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast('Session request deleted');
    }
  };

  const handleUpdateCoordinator = async (coord) => {
    setSavingCoordId(coord.id);
    const { error } = await supabase
      .from('department_coordinators')
      .update({
        coordinator_name: coord.coordinator_name?.trim() || null,
        coordinator_email: coord.coordinator_email?.trim() || null,
      })
      .eq('id', coord.id);
    setSavingCoordId(null);
    if (error) showToast(`Error: ${error.message}`);
    else showToast(`Updated ${coord.department} coordinator`);
  };

  const handleDeleteMessage = async (id) => {
    if (!confirm('Delete this contact message?')) return;
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (!error) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast('Message deleted');
    }
  };

  const handleDeleteOpportunity = async (id) => {
    if (!confirm('Delete this job/opportunity listing?')) return;
    const { error } = await supabase.from('opportunities').delete().eq('id', id);
    if (!error) {
      setOpportunities((prev) => prev.filter((o) => o.id !== id));
      showToast('Opportunity deleted');
    }
  };

  const pendingCount = sessions.filter((s) => s.status === 'pending').length;

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Submissions &amp; Listings</h1>
          <p className="m3-page-subtitle">
            Approve alumni session requests, configure department coordinator emails, and review inquiries, giving &amp; jobs.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div className="m3-segmented">
          {[
            ['sessions', Presentation, `Sessions (${pendingCount} pending)`],
            ['coordinators', Settings, `Dept Coordinators (${coordinators.length})`],
            ['messages', Mail, `Messages (${messages.length})`],
            ['contributions', HandCoins, `Contributions (${contributions.length})`],
            ['opportunities', Briefcase, `Opportunities (${opportunities.length})`],
          ].map(([tab, Icon, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`m3-seg-btn ${activeTab === tab ? 'active' : ''}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="m3-card">
        {loading ? (
          <p style={{ color: 'var(--m3-muted)' }}>Loading...</p>
        ) : activeTab === 'sessions' ? (
          sessions.length === 0 ? (
            <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No alumni session requests yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {sessions.map((s) => (
                <div key={s.id} style={{ padding: '18px', border: '1px solid var(--m3-outline)', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <strong style={{ color: 'var(--m3-on-surface)', fontSize: '1rem' }}>{s.topic}</strong>
                      <span className={`m3-chip ${s.status === 'approved' ? 'm3-chip-primary' : s.status === 'rejected' ? 'm3-chip-neutral' : 'm3-chip-gold'}`}>
                        {s.status}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 4px', fontSize: '0.86rem', color: 'var(--m3-on-surface-variant)' }}>
                      <strong>{s.alumni_name}</strong> ({s.alumni_email}{s.alumni_phone ? ` · ${s.alumni_phone}` : ''})
                      {s.batch ? ` · Batch ${s.batch}` : ''}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--m3-muted)' }}>
                      {s.session_type} · Target Dept: <strong style={{ color: 'var(--m3-primary)' }}>{s.target_department}</strong>
                      {s.preferred_date ? ` · Preferred: ${new Date(s.preferred_date).toLocaleDateString()}` : ''}
                    </p>
                    {s.description && (
                      <p style={{ margin: '8px 0 0', fontSize: '0.86rem', color: 'var(--m3-on-surface-variant)', lineHeight: 1.5 }}>
                        {s.description}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {s.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleSessionAction(s.id, 'approve')}
                          disabled={processingId === s.id}
                          className="m3-btn m3-btn-filled m3-btn-sm"
                        >
                          <CheckCircle2 size={14} /> {processingId === s.id ? 'Approving...' : 'Approve & Notify'}
                        </button>
                        <button
                          onClick={() => handleSessionAction(s.id, 'reject')}
                          disabled={processingId === s.id}
                          className="m3-btn m3-btn-outlined m3-btn-sm"
                        >
                          <XCircle size={14} /> Decline
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDeleteSession(s.id)} className="m3-icon-btn m3-icon-btn-danger" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'coordinators' ? (
          coordinators.length === 0 ? (
            <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2.5rem 0' }}>
              No department coordinators found. Run <code>supabase/sessions_schema.sql</code> in Supabase SQL Editor.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {coordinators.map((coord) => (
                <div key={coord.id} style={{ padding: '14px 16px', border: '1px solid var(--m3-outline)', borderRadius: '14px', display: 'grid', gridTemplateColumns: 'minmax(200px, 1.2fr) 1fr 1fr auto', gap: '12px', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--m3-on-surface)' }}>
                    {coord.department}
                  </div>
                  <input
                    value={coord.coordinator_name || ''}
                    onChange={(e) => setCoordinators((prev) => prev.map((c) => c.id === coord.id ? { ...c, coordinator_name: e.target.value } : c))}
                    placeholder="Coordinator Name"
                    className="m3-input"
                  />
                  <input
                    type="email"
                    value={coord.coordinator_email || ''}
                    onChange={(e) => setCoordinators((prev) => prev.map((c) => c.id === coord.id ? { ...c, coordinator_email: e.target.value } : c))}
                    placeholder="coordinator@sode-edu.in"
                    className="m3-input"
                  />
                  <button
                    onClick={() => handleUpdateCoordinator(coord)}
                    disabled={savingCoordId === coord.id}
                    className="m3-btn m3-btn-tonal m3-btn-sm"
                  >
                    <Save size={14} /> {savingCoordId === coord.id ? 'Saving...' : 'Save'}
                  </button>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'messages' ? (
          messages.length === 0 ? (
            <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No contact messages yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {messages.map((m) => (
                <div key={m.id} style={{ padding: '16px', border: '1px solid var(--m3-outline)', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <strong style={{ color: 'var(--m3-on-surface)' }}>{m.name}</strong>
                      <a href={`mailto:${m.email}`} style={{ fontSize: '0.84rem', color: 'var(--m3-primary)', textDecoration: 'none', fontWeight: 600 }}>{m.email}</a>
                      <span style={{ fontSize: '0.75rem', color: 'var(--m3-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} /> {new Date(m.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: 'var(--m3-on-surface-variant)', fontSize: '0.9rem', lineHeight: 1.5 }}>{m.message}</p>
                  </div>
                  <button onClick={() => handleDeleteMessage(m.id)} className="m3-icon-btn m3-icon-btn-danger" title="Delete message">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'contributions' ? (
          contributions.length === 0 ? (
            <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No contribution pledges recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {contributions.map((c) => (
                <div key={c.id} style={{ padding: '16px', border: '1px solid var(--m3-outline)', borderRadius: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                    <div>
                      <strong style={{ color: 'var(--m3-on-surface)', fontSize: '1rem' }}>{c.name}</strong>
                      <span style={{ marginLeft: '8px', fontSize: '0.82rem', color: 'var(--m3-muted)' }}>Batch {c.batch}</span>
                    </div>
                    <span className="m3-chip m3-chip-gold">
                      ₹ {Number(c.amount).toLocaleString('en-IN')} • {c.purpose}
                    </span>
                  </div>
                  <p style={{ margin: '2px 0', fontSize: '0.84rem', color: 'var(--m3-muted)' }}>
                    {c.email} • {c.mobile} {c.receive_80g ? `• 80G Requested (PAN: ${c.pan || 'Not provided'})` : ''}
                  </p>
                  {c.remarks && <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--m3-on-surface-variant)' }}>Remarks: {c.remarks}</p>}
                </div>
              ))}
            </div>
          )
        ) : opportunities.length === 0 ? (
          <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No job opportunities posted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {opportunities.map((o) => (
              <div key={o.id} style={{ padding: '16px', border: '1px solid var(--m3-outline)', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--m3-on-surface)' }}>{o.title}</strong>
                  <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--m3-muted)' }}>
                    {o.company} {o.location ? `• ${o.location}` : ''} • {o.type} • Posted by {o.posted_by || 'Member'}
                  </p>
                </div>
                <button onClick={() => handleDeleteOpportunity(o.id)} className="m3-icon-btn m3-icon-btn-danger" title="Delete opportunity">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fallback Email Dialog if RESEND_API_KEY is not set */}
      {mailtoPrompt && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setMailtoPrompt(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '460px' }}>
            <div className="m3-dialog-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Session Approved</h3>
              <button onClick={() => setMailtoPrompt(null)} className="m3-icon-btn" aria-label="Close"><X size={18} /></button>
            </div>
            <div className="m3-dialog-body">
              <p style={{ margin: '0 0 12px', color: 'var(--m3-on-surface-variant)', lineHeight: 1.55 }}>
                The session request has been marked <strong>Approved</strong>. Automatic server email is not configured yet (<code>RESEND_API_KEY</code>), so click below to send the pre-filled email to <strong>{mailtoPrompt.coordinatorName}</strong> ({mailtoPrompt.coordinatorEmail}).
              </p>
            </div>
            <div className="m3-dialog-footer">
              <button onClick={() => setMailtoPrompt(null)} className="m3-btn m3-btn-outlined">Close</button>
              <a href={mailtoPrompt.mailtoUrl} onClick={() => setMailtoPrompt(null)} className="m3-btn m3-btn-filled">
                <Send size={15} /> Email Coordinator
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
