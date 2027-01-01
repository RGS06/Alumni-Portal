'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { MessageSquare, Trash2, Eye, AlertTriangle, MessageCircle } from 'lucide-react';

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function AdminModerationPage() {
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('posts').select('*').order('created_at', { ascending: false }).limit(60);
    setPosts(data || []);
    setLoading(false);
  }, []);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('comments').select('*, posts(title)').order('created_at', { ascending: false }).limit(60);
    setComments(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (activeTab === 'posts') fetchPosts();
    else fetchComments();
  }, [activeTab, fetchPosts, fetchComments]);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(confirmTarget.id);
    const table = activeTab === 'posts' ? 'posts' : 'comments';
    const { error } = await supabase.from(table).delete().eq('id', confirmTarget.id);
    setDeleting(null);
    setConfirmTarget(null);
    if (!error) {
      showToast(`${activeTab === 'posts' ? 'Post' : 'Comment'} deleted`);
      if (activeTab === 'posts') fetchPosts();
      else fetchComments();
    }
  };

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Content Moderation</h1>
          <p className="m3-page-subtitle">Review and remove community forum posts and comments.</p>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div className="m3-segmented">
          {[['posts', MessageSquare, 'Posts'], ['comments', MessageCircle, 'Comments']].map(([tab, Icon, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`m3-seg-btn ${activeTab === tab ? 'active' : ''}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="m3-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ height: '68px', background: 'var(--m3-surface-variant)', borderRadius: '12px' }} />
            ))}
          </div>
        ) : (activeTab === 'posts' ? posts : comments).length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center' }}>
            <MessageSquare size={40} style={{ color: 'var(--m3-muted)', marginBottom: '12px', opacity: 0.6 }} />
            <p style={{ color: 'var(--m3-muted)', margin: 0 }}>No {activeTab} found.</p>
          </div>
        ) : activeTab === 'posts' ? (
          posts.map((post) => (
            <div key={post.id} style={{
              display: 'flex', gap: '14px', padding: '16px 20px',
              borderBottom: '1px solid var(--m3-outline)', alignItems: 'center',
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '12px', background: 'var(--m3-primary-container)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--m3-primary)', flexShrink: 0,
              }}>
                <MessageSquare size={17} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--m3-on-surface)', fontSize: '0.94rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {post.title}
                </p>
                <p style={{ margin: '3px 0 0', fontSize: '0.78rem', color: 'var(--m3-muted)' }}>
                  by <strong>{post.author_name || 'Unknown'}</strong> · {post.category} · {timeAgo(post.created_at)}
                </p>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <a href={`/community/${post.id}`} target="_blank" rel="noopener noreferrer" className="m3-icon-btn m3-icon-btn-outlined" title="View post">
                  <Eye size={15} />
                </a>
                <button onClick={() => setConfirmTarget(post)} className="m3-icon-btn m3-icon-btn-danger" title="Delete post">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        ) : (
          comments.map((comment) => (
            <div key={comment.id} style={{
              display: 'flex', gap: '14px', padding: '16px 20px',
              borderBottom: '1px solid var(--m3-outline)', alignItems: 'center',
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '12px', background: 'var(--m3-surface-variant)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--m3-on-surface)', flexShrink: 0,
              }}>
                <MessageCircle size={17} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--m3-muted)' }}>
                  by <strong style={{ color: 'var(--m3-on-surface)' }}>{comment.author_name || 'Unknown'}</strong>
                  {comment.posts?.title && <> on <em>&ldquo;{comment.posts.title}&rdquo;</em></>}
                  · {timeAgo(comment.created_at)}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--m3-on-surface-variant)', lineHeight: 1.5 }}>
                  {comment.content}
                </p>
              </div>
              <button onClick={() => setConfirmTarget(comment)} className="m3-icon-btn m3-icon-btn-danger" title="Delete comment">
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      {confirmTarget && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setConfirmTarget(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '400px' }}>
            <div className="m3-dialog-body" style={{ textAlign: 'center', padding: '28px 24px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--m3-danger-container)', color: 'var(--m3-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ margin: '0 0 8px', color: 'var(--m3-on-surface)' }}>
                Delete {activeTab === 'posts' ? 'Post' : 'Comment'}?
              </h3>
              <p style={{ color: 'var(--m3-muted)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>
                {activeTab === 'posts' ? (
                  <>This will permanently delete <strong>&ldquo;{confirmTarget.title}&rdquo;</strong> and all its comments.</>
                ) : (
                  <>This will permanently delete this comment by <strong>{confirmTarget.author_name}</strong>.</>
                )}
              </p>
            </div>
            <div className="m3-dialog-footer" style={{ justifyContent: 'center' }}>
              <button onClick={() => setConfirmTarget(null)} className="m3-btn m3-btn-outlined">Cancel</button>
              <button onClick={handleDelete} disabled={!!deleting} className="m3-btn m3-btn-danger-filled">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
