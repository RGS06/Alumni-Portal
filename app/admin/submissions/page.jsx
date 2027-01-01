'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Mail, HandCoins, Briefcase, Trash2, Calendar } from 'lucide-react';

export default function AdminSubmissionsPage() {
  const [activeTab, setActiveTab] = useState('messages');
  const [messages, setMessages] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [mRes, cRes, oRes] = await Promise.all([
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('contributions').select('*').order('created_at', { ascending: false }),
      supabase.from('opportunities').select('*').order('created_at', { ascending: false }),
    ]);

    setMessages(mRes.data || []);
    setContributions(cRes.data || []);
    setOpportunities(oRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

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

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Submissions &amp; Listings</h1>
          <p className="m3-page-subtitle">Review contact inquiries, Corpus Fund contribution pledges, and alumni job postings.</p>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div className="m3-segmented">
          {[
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
    </div>
  );
}
