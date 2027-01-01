'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import FadeIn from '../../components/ui/FadeIn';
import { Image as ImageIcon, FileText, ExternalLink, Calendar } from 'lucide-react';

const MEDIA_TABS = ['All', 'Gallery', 'Event', 'Achievement', 'News', 'Document', 'Other'];

function isImageUrl(url) {
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(url) || url.includes('/storage/v1/object/public/alumni-media/');
}

export default function MediaPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('All');

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('media_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setItems(data);
      }
      setLoading(false);
    };
    fetchMedia();
  }, []);

  const filtered = useMemo(() => {
    if (activeType === 'All') return items;
    return items.filter((item) => item.type === activeType);
  }, [items, activeType]);

  return (
    <>
      <section className="page-header">
        <FadeIn className="wrapper">
          <h1>Media &amp; Gallery</h1>
          <p>Relive the memories. Browse alumni visits, notable achievements, documents, and campus event highlights.</p>
        </FadeIn>
      </section>

      <section className="section-padding bg-light" style={{ minHeight: '55vh' }}>
        <FadeIn className="wrapper">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            {MEDIA_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveType(tab)}
                style={{
                  padding: '0.55rem 1.2rem',
                  borderRadius: '999px',
                  border: activeType === tab ? 'none' : '1px solid var(--border-light)',
                  background: activeType === tab ? 'var(--primary-color)' : 'white',
                  color: activeType === tab ? 'white' : 'var(--text-body)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="feed-grid">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="feed-card" style={{ height: '280px', background: 'white', opacity: 0.7 }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1.5rem', background: 'white', borderRadius: '24px', border: '1px solid var(--border-light)' }}>
              <ImageIcon size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.6 }} />
              <h3 style={{ margin: '0 0 0.5rem', color: 'var(--accent-dark)' }}>No media items yet</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                {activeType === 'All'
                  ? 'Media, achievements, and event photos uploaded by admins will appear here.'
                  : `No items found under "${activeType}".`}
              </p>
            </div>
          ) : (
            <div className="feed-grid">
              {filtered.map((item) => {
                const hasImage = isImageUrl(item.url);
                return (
                  <article key={item.id} className="feed-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {hasImage ? (
                      <div className="feed-img" style={{ position: 'relative', height: '220px' }}>
                        <img
                          src={item.url}
                          alt={item.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <span className="feed-tag">{item.type}</span>
                      </div>
                    ) : (
                      <div style={{ padding: '1.25rem 1.5rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{
                          padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700,
                          background: 'rgba(123,20,54,0.1)', color: 'var(--primary-color)',
                        }}>
                          {item.type}
                        </span>
                        <FileText size={20} style={{ color: 'var(--text-muted)' }} />
                      </div>
                    )}

                    <div className="feed-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <h3 style={{ marginBottom: '0.5rem' }}>{item.title}</h3>
                        {item.description && (
                          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{item.description}</p>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={14} /> {new Date(item.created_at).toLocaleDateString()}
                        </span>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="feed-link"
                            style={{ margin: 0 }}
                          >
                            Open <ExternalLink size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </FadeIn>
      </section>
    </>
  );
}
