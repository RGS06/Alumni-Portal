'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import FadeIn from './ui/FadeIn';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

const FALLBACK_UPDATES = [
  {
    id: 'fallback-1',
    type: 'Event',
    title: 'Annual Alumni Meet 2026',
    description: 'Join us as we host the largest reunion in SMVITM history. Reconnect with batchmates and faculty.',
    url: '/events',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500&h=300&fit=crop',
  },
  {
    id: 'fallback-2',
    type: 'Tech Talk',
    title: 'AI in Healthcare - Guest Lecture',
    description: 'Alumni domain experts regularly visit campus to discuss disruptive innovations and mentor students.',
    url: '/mentorship',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
  },
  {
    id: 'fallback-3',
    type: 'Achievement',
    title: 'Alumni Career & Startup Highlights',
    description: 'Celebrating the widespread footprint of SMVITM graduates across global tech and entrepreneurial ventures.',
    url: '/media',
    image: 'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=500&h=300&fit=crop',
  },
];

function isImageUrl(url) {
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(url) || url.includes('/storage/v1/object/public/alumni-media/');
}

export default function LatestUpdates() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const fetchUpdates = async () => {
      const { data, error } = await supabase
        .from('media_items')
        .select('*')
        .in('type', ['Event', 'News', 'Achievement'])
        .order('created_at', { ascending: false })
        .limit(3);

      if (!error && data && data.length > 0) {
        setItems(data);
      } else {
        setItems(FALLBACK_UPDATES);
      }
      setLoaded(true);
    };
    fetchUpdates();
  }, []);

  const displayItems = loaded ? items : FALLBACK_UPDATES;

  return (
    <section className="latest-updates section-padding bg-light">
      <FadeIn className="wrapper">
        <div className="section-header">
          <h2>Latest Updates</h2>
          <p>What&apos;s happening inside the network.</p>
        </div>

        <div className="feed-grid">
          {displayItems.map((item) => {
            const imgSrc = item.image || (isImageUrl(item.url) ? item.url : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500&h=300&fit=crop');
            const isExternal = item.url && item.url.startsWith('http');
            const targetHref = item.url && !isImageUrl(item.url) ? item.url : '/media';

            return (
              <article key={item.id} className="feed-card">
                <div className="feed-img" style={{ position: 'relative' }}>
                  <img src={imgSrc} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span className="feed-tag">{item.type}</span>
                </div>
                <div className="feed-content">
                  <h3>{item.title}</h3>
                  <p>{item.description || 'View full details in the Alumni Media & Events archive.'}</p>
                  {isExternal && !isImageUrl(item.url) ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="feed-link">
                      Read More <ChevronRight size={18} />
                    </a>
                  ) : (
                    <Link href={targetHref} className="feed-link">
                      Read More <ChevronRight size={18} />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </FadeIn>
    </section>
  );
}
