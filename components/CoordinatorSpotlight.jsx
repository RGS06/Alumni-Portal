'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const FALLBACK_COORDINATOR = {
  name: 'Mr. Ganesh U. G.',
  role: 'Institutional Alumni Coordinator',
  bio: 'Directing the complete lifecycle of alumni engagement at SMVITM, ensuring strategic goals are met across all technical departments with utmost dedication.',
  image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ganesh-U-G.webp',
};

export default function CoordinatorSpotlight() {
  const [coordinator, setCoordinator] = useState(FALLBACK_COORDINATOR);

  useEffect(() => {
    const fetchCoordinator = async () => {
      const { data, error } = await supabase
        .from('association_members')
        .select('*')
        .eq('category', 'coordinator')
        .order('sort_order', { ascending: true })
        .limit(1);

      if (!error && data && data.length > 0) {
        setCoordinator(data[0]);
      }
    };
    fetchCoordinator();
  }, []);

  return (
    <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '2rem', maxWidth: '800px', margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
        <img
          src={coordinator.image_url || FALLBACK_COORDINATOR.image_url}
          alt={coordinator.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', border: '4px solid var(--secondary-color)', boxShadow: '0 8px 24px rgba(197,144,72,0.2)' }}
        />
      </div>
      <div style={{ flex: '1', minWidth: '300px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'var(--primary-color)' }}>{coordinator.name}</h3>
        <span style={{ display: 'inline-block', background: 'rgba(18, 33, 71, 0.08)', color: 'var(--accent-dark)', padding: '0.35rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', marginBottom: '1rem' }}>
          {coordinator.role || 'Institutional Alumni Coordinator'}
        </span>
        <p style={{ margin: 0, color: 'var(--text-body)', textAlign: 'justify', fontSize: '1.05rem' }}>
          {coordinator.bio || FALLBACK_COORDINATOR.bio}
        </p>
      </div>
    </div>
  );
}
