import FadeIn from '../../components/ui/FadeIn';
import LatestUpdates from '../../components/LatestUpdates';
import Link from 'next/link';
import { Presentation } from 'lucide-react';

export const metadata = {
  title: 'Alumni Events | SMVITMAA',
};

export default function EventsPage() {
  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Events, Meets &amp; Interactions</h1>
          <p>Stay connected through our officially sanctioned alumni meets and regular interaction programs.</p>
        </FadeIn>
      </section>

      <section className="section-padding" style={{ paddingBottom: 0 }}>
        <FadeIn className="wrapper">
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '2rem 2.5rem',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
            flexWrap: 'wrap',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1, minWidth: '260px' }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '14px',
                background: 'rgba(123, 20, 54, 0.1)', color: 'var(--primary-color)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Presentation size={24} />
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-dark)' }}>Want to Conduct an Alumni Session or Event?</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                  Submit a session proposal for your chosen department. Once approved by Admin, it is routed to that department&apos;s Alumni Coordinator.
                </p>
              </div>
            </div>
            <Link href="/mentorship" className="btn-primary" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
              Request an Alumni Session
            </Link>
          </div>
        </FadeIn>
      </section>

      <LatestUpdates />
    </>
  );
}
