'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../components/AuthContext';
import FadeIn from '../../components/ui/FadeIn';
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const { error } = await supabase.from('contact_messages').insert({
      user_id: user?.id || null,
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg('Unable to send message right now. Please try again or email alumni@sode-edu.in.');
      return;
    }

    setForm({ name: '', email: '', message: '' });
    setSent(true);
  };

  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Contact Us</h1>
          <p>Have questions, want to update details, or provide feedback? Reach out to the committee.</p>
        </FadeIn>
      </section>

      <section className="section-padding bg-light">
        <FadeIn className="wrapper about-grid">
          <div>
            <h2>Get In Touch</h2>
            <p>The Alumni Cell is always open to feedback and collaboration.</p>

            <div style={{ marginTop: '2rem', display: 'grid', gap: '1rem' }}>
              <p style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--accent-dark)', margin: 0 }}>
                <MapPin className="text-secondary" /> SMVITM Campus, Bantakal, Udupi
              </p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--accent-dark)', margin: 0 }}>
                <Mail className="text-secondary" /> alumni@sode-edu.in
              </p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--accent-dark)', margin: 0 }}>
                <Phone className="text-secondary" /> +91 0820 2589182
              </p>
            </div>
          </div>

          {sent ? (
            <div className="post-input" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1rem', padding: '3rem 2rem' }}>
              <CheckCircle2 size={44} style={{ color: '#16a34a' }} />
              <h3 style={{ margin: 0, color: 'var(--accent-dark)' }}>Message Sent!</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Thank you for reaching out. The Alumni Cell committee will get back to you soon.
              </p>
              <button onClick={() => setSent(false)} className="btn-outline" style={{ marginTop: '0.5rem' }}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="post-input" style={{ flexDirection: 'column', gap: '1.25rem', padding: '2.5rem' }}>
              {errorMsg && (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(220,38,38,0.08)', color: '#dc2626', fontSize: '0.9rem' }}>
                  {errorMsg}
                </div>
              )}
              <input
                type="text"
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{ borderRadius: '8px', padding: '1rem', border: '1px solid var(--border-light)' }}
              />
              <input
                type="email"
                required
                placeholder="Your Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ borderRadius: '8px', padding: '1rem', border: '1px solid var(--border-light)' }}
              />
              <textarea
                required
                placeholder="Your Message..."
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1rem', outline: 'none', fontFamily: 'var(--font-body)', fontSize: '1rem', resize: 'vertical' }}
              />
              <button type="submit" disabled={submitting} className="btn-primary large">
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </FadeIn>
      </section>
    </>
  );
}
