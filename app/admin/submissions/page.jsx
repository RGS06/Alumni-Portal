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
    <div style={{ padding: '2.5rem', maxWidth: '1100px' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 999,
          background: 'var(--accent-dark)', color: 'white', padding: '12px 20px',
          borderRadius: '12px', fontSize: '0.88rem', fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
        }}>{toast}</div>
      )}

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--accent-dark)' }}>Submissions &amp; Listings</h1>
        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Review contact inquiries, Corpus Fund contribution pledges, and alumni job postings.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'inline-flex', flexWrap: 'wrap', background: 'white', borderRadius: '14px', border: '1px solid var(--border-light)', padding: '4px', gap: '4px', marginBottom: '1.5rem' }}>
        {[
          ['messages', Mail, `Contact Messages (${messages.length})`],
          ['contributions', HandCoins, `Contributions (${contributions.length})`],
          ['opportunities', Briefcase, `Opportunities (${opportunities.length})`],
        ].map(([tab, Icon, label]) => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 18px',
            borderRadius: '10px', border: 'none', cursor: 'pointer',
            background: activeTab === tab ? 'var(--primary-color)' : 'transparent',
            color: activeTab === tab ? 'white' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.86rem',
          }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
        ) : activeTab === 'messages' ? (
          messages.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No contact messages yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {messages.map((m) => (
                <div key={m.id} style={{ padding: '1.1rem 1.25rem', border: '1px solid var(--border-light)', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                      <strong style={{ color: 'var(--accent-dark)' }}>{m.name}</strong>
                      <a href={`mailto:${m.email}`} style={{ fontSize: '0.85rem', color: 'var(--primary-color)', textDecoration: 'none' }}>{m.email}</a>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} /> {new Date(m.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-body)', fontSize: '0.92rem', lineHeight: 1.5 }}>{m.message}</p>
                  </div>
                  <button onClick={() => handleDeleteMessage(m.id)} style={{ background: 'rgba(220,38,38,0.08)', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '0.5rem', cursor: 'pointer' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'contributions' ? (
          contributions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No contribution pledges recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {contributions.map((c) => (
                <div key={c.id} style={{ padding: '1.1rem 1.25rem', border: '1px solid var(--border-light)', borderRadius: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <div>
                      <strong style={{ color: 'var(--accent-dark)', fontSize: '1rem' }}>{c.name}</strong>
                      <span style={{ marginLeft: '0.6rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>Batch {c.batch}</span>
                    </div>
                    <span style={{ padding: '4px 12px', borderRadius: '999px', background: 'rgba(197,144,72,0.15)', color: '#a37639', fontWeight: 800, fontSize: '0.9rem' }}>
                      ₹ {Number(c.amount).toLocaleString('en-IN')} • {c.purpose}
                    </span>
                  </div>
                  <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {c.email} • {c.mobile} {c.receive_80g ? `• 80G Requested (PAN: ${c.pan || 'Not provided'})` : ''}
                  </p>
                  {c.remarks && <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--text-body)' }}>Remarks: {c.remarks}</p>}
                </div>
              ))}
            </div>
          )
        ) : opportunities.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2.5rem 0' }}>No job opportunities posted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {opportunities.map((o) => (
              <div key={o.id} style={{ padding: '1.1rem 1.25rem', border: '1px solid var(--border-light)', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--accent-dark)' }}>{o.title}</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {o.company} {o.location ? `• ${o.location}` : ''} • {o.type} • Posted by {o.posted_by || 'Member'}
                  </p>
                </div>
                <button onClick={() => handleDeleteOpportunity(o.id)} style={{ background: 'rgba(220,38,38,0.08)', color: '#dc2626', border: 'none', borderRadius: '8px', padding: '0.5rem', cursor: 'pointer' }}>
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
