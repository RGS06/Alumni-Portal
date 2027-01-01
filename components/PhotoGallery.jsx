'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';

export default function PhotoGallery({ images = [], loading = false }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setSelectedIndex(null);
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [selectedIndex]);

  const showNext = () => {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const showPrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  if (loading || !images || images.length === 0) {
    return (
      <div className="wrapper" style={{ padding: '2rem 1rem 3rem' }}>
        <div style={{
          maxWidth: '460px',
          margin: '0 auto 2.5rem',
          background: 'white',
          borderRadius: '24px',
          padding: '1.75rem 2rem',
          border: '1px solid var(--border-light)',
          boxShadow: '0 14px 40px rgba(18, 33, 71, 0.06)',
          textAlign: 'center',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(123, 20, 54, 0.1), rgba(197, 144, 72, 0.16))',
            color: 'var(--primary-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
          }}>
            <Images size={22} />
          </div>

          <h4 style={{ margin: '0 0 0.35rem', color: 'var(--accent-dark)', fontSize: '1.05rem', fontWeight: 700 }}>
            {loading ? 'Curating Alumni Gallery' : 'Updating Gallery Collection'}
          </h4>
          <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
            {loading ? 'Fetching spotlights and campus memories...' : 'New spotlight moments are being prepared.'}
          </p>

          <div style={{
            width: '100%',
            height: '8px',
            borderRadius: '9999px',
            background: 'rgba(123, 20, 54, 0.08)',
            overflow: 'hidden',
            position: 'relative',
          }}>
            <div className="gallery-progress-bar" />
          </div>
        </div>

        <div className="photo-gallery-wall">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="gallery-skeleton-card"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>

        <style jsx>{`
          .gallery-progress-bar {
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            width: 45%;
            border-radius: 9999px;
            background: linear-gradient(90deg, var(--primary-color), var(--secondary-color), var(--primary-color));
            box-shadow: 0 0 12px rgba(197, 144, 72, 0.45);
            animation: galleryProgressSlide 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          .gallery-skeleton-card {
            height: 240px;
            border-radius: 18px;
            background: linear-gradient(90deg, #eceff5 25%, #f6f8fc 50%, #eceff5 75%);
            background-size: 200% 100%;
            animation: galleryShimmer 1.6s ease-in-out infinite;
          }
          @keyframes galleryProgressSlide {
            0% { left: -45%; }
            100% { left: 105%; }
          }
          @keyframes galleryShimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <div className="photo-gallery-wall">
        {images.map((url, index) => (
          <div key={index} className="gallery-item group" onClick={() => setSelectedIndex(index)}>
            <img src={url} alt={`Gallery Image ${index + 1}`} loading="lazy" />
            <div className="gallery-overlay">
              <span className="view-text">View Poster</span>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal using Portal to escape CSS transform bounds */}
      {mounted && selectedIndex !== null && createPortal(
        <div className="lightbox-overlay active" onClick={(e) => { if (e.target.classList.contains('lightbox-overlay')) setSelectedIndex(null); }}>
          <button className="lightbox-close" onClick={() => setSelectedIndex(null)} aria-label="Close">
            <X size={32} />
          </button>
          
          <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); showPrev(); }} aria-label="Previous">
            <ChevronLeft size={40} />
          </button>
          
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img key={selectedIndex} src={images[selectedIndex]} alt={`Gallery Image ${selectedIndex + 1}`} />
          </div>

          <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); showNext(); }} aria-label="Next">
            <ChevronRight size={40} />
          </button>
          
          <div className="lightbox-counter">
            {selectedIndex + 1} / {images.length}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
