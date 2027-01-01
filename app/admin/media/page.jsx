'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Upload, Trash2, Image, FileText, Link2, Plus, X, ExternalLink, Edit2, Save } from 'lucide-react';

const MEDIA_TYPES = ['Event', 'Achievement', 'News', 'Document', 'Gallery', 'Other'];

function UploadForm({ onUploaded }) {
  const [form, setForm] = useState({ title: '', description: '', type: 'Event', url: '', file: null });
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef();

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setMsg('Title is required.');
      return;
    }
    setUploading(true);
    setMsg('');

    let fileUrl = form.url;

    if (form.file) {
      const ext = form.file.name.split('.').pop();
      const path = `media/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('alumni-media')
        .upload(path, form.file, { upsert: true, contentType: form.file.type });
      if (uploadError) {
        setMsg(`Upload error: ${uploadError.message}`);
        setUploading(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from('alumni-media').getPublicUrl(path);
      fileUrl = publicUrl;
    }

    const { error } = await supabase.from('media_items').insert({
      title: form.title.trim(),
      description: form.description.trim() || null,
      type: form.type,
      url: fileUrl || null,
    });

    setUploading(false);
    if (error) {
      setMsg(`Error: ${error.message}`);
      return;
    }
    setMsg('');
    setForm({ title: '', description: '', type: 'Event', url: '', file: null });
    if (fileRef.current) fileRef.current.value = '';
    onUploaded();
  };

  return (
    <form onSubmit={handleSubmit} className="m3-card" style={{ marginBottom: '24px' }}>
      <h3 style={{ margin: '0 0 18px', fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Plus size={18} style={{ color: 'var(--m3-primary)' }} /> Add Media / Announcement
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div className="m3-field">
          <label className="m3-label">Title *</label>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Annual Alumni Meet 2026" className="m3-input" required />
        </div>
        <div className="m3-field">
          <label className="m3-label">Type</label>
          <select value={form.type} onChange={(e) => set('type', e.target.value)} className="m3-select">
            {MEDIA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="m3-field" style={{ gridColumn: '1 / -1' }}>
          <label className="m3-label">Description</label>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={2} placeholder="Optional description..." className="m3-textarea" />
        </div>
        <div className="m3-field">
          <label className="m3-label">Upload File</label>
          <input type="file" ref={fileRef} accept="image/*,video/*,.pdf,.doc,.docx" onChange={(e) => set('file', e.target.files[0] || null)} className="m3-input" style={{ padding: '7px 12px' }} />
        </div>
        <div className="m3-field">
          <label className="m3-label">Or External URL</label>
          <input value={form.url} onChange={(e) => set('url', e.target.value)} placeholder="https://..." className="m3-input" />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', gap: '12px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--m3-danger)', fontWeight: 600 }}>{msg}</span>
        <button type="submit" disabled={uploading} className="m3-btn m3-btn-filled">
          <Upload size={16} /> {uploading ? 'Uploading...' : 'Add Entry'}
        </button>
      </div>
    </form>
  );
}

export default function AdminMediaPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchItems = async () => {
    setLoading(true);
    let q = supabase.from('media_items').select('*').order('created_at', { ascending: false });
    if (filter !== 'all') q = q.eq('type', filter);
    const { data } = await q;
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, [filter]);

  const handleDelete = async (item) => {
    setDeleting(item.id);
    if (item.url?.includes('alumni-media')) {
      const path = item.url.split('/alumni-media/')[1];
      if (path) await supabase.storage.from('alumni-media').remove([path]);
    }
    await supabase.from('media_items').delete().eq('id', item.id);
    setDeleting(null);
    showToast('Item deleted');
    fetchItems();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setEditSaving(true);
    try {
      let fileUrl = editing.url?.trim() || null;
      if (editing.newFile) {
        const ext = editing.newFile.name.split('.').pop();
        const path = `media/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('alumni-media')
          .upload(path, editing.newFile, { upsert: true, contentType: editing.newFile.type });
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('alumni-media').getPublicUrl(path);
        fileUrl = publicUrl;
      }

      const { error } = await supabase
        .from('media_items')
        .update({
          title: editing.title.trim(),
          description: editing.description?.trim() || null,
          type: editing.type,
          url: fileUrl,
        })
        .eq('id', editing.id);

      if (error) throw error;
      setEditing(null);
      showToast('Media item updated');
      fetchItems();
    } catch (err) {
      showToast(`Update failed: ${err.message}`);
    } finally {
      setEditSaving(false);
    }
  };

  const typeColors = { Event: '#7B1436', Achievement: '#C59048', News: '#122147', Document: '#2563eb', Gallery: '#059669', Other: '#6b7280' };

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Media &amp; Announcements</h1>
          <p className="m3-page-subtitle">Upload photos, documents, events, and news displayed on the portal.</p>
        </div>
      </div>

      <UploadForm onUploaded={fetchItems} />

      <div style={{ marginBottom: '20px' }}>
        <div className="m3-segmented">
          {['all', ...MEDIA_TYPES].map((t) => (
            <button key={t} onClick={() => setFilter(t)} className={`m3-seg-btn ${filter === t ? 'active' : ''}`}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="m3-card" style={{ height: '140px' }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="m3-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <Image size={40} style={{ color: 'var(--m3-muted)', marginBottom: '12px', opacity: 0.6 }} />
          <p style={{ color: 'var(--m3-muted)', margin: 0 }}>No media items yet. Add one above.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {items.map((item) => {
            const color = typeColors[item.type] || '#6b7280';
            const isImage = item.url && /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(item.url);
            return (
              <div key={item.id} className="m3-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {isImage ? (
                  <div style={{ height: '150px', overflow: 'hidden', background: 'var(--m3-surface-variant)' }}>
                    <img src={item.url} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ) : (
                  <div style={{ height: '84px', background: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.url ? <Link2 size={26} style={{ color }} /> : <FileText size={26} style={{ color }} />}
                  </div>
                )}

                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                      <p style={{ margin: 0, fontWeight: 700, color: 'var(--m3-on-surface)', fontSize: '0.94rem', lineHeight: 1.35 }}>{item.title}</p>
                      <span className="m3-chip" style={{ background: `${color}18`, color }}>{item.type}</span>
                    </div>
                    {item.description && (
                      <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: 'var(--m3-muted)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--m3-outline)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--m3-muted)' }}>
                      {new Date(item.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="m3-icon-btn m3-icon-btn-outlined" title="Open link">
                          <ExternalLink size={14} />
                        </a>
                      )}
                      <button onClick={() => setEditing({ ...item, description: item.description || '', url: item.url || '', newFile: null })} className="m3-icon-btn m3-icon-btn-outlined" title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(item)} disabled={deleting === item.id} className="m3-icon-btn m3-icon-btn-danger" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '520px' }}>
            <div className="m3-dialog-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Edit Media Item</h3>
              <button onClick={() => setEditing(null)} className="m3-icon-btn" aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="m3-dialog-body" style={{ display: 'grid', gap: '16px' }}>
                <div className="m3-field">
                  <label className="m3-label">Title *</label>
                  <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Type</label>
                  <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })} className="m3-select">
                    {MEDIA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="m3-field">
                  <label className="m3-label">Description</label>
                  <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="m3-textarea" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Replace File (Optional)</label>
                  <input type="file" accept="image/*,video/*,.pdf,.doc,.docx" onChange={(e) => setEditing({ ...editing, newFile: e.target.files[0] || null })} className="m3-input" style={{ padding: '7px 12px' }} />
                </div>
                <div className="m3-field">
                  <label className="m3-label">URL</label>
                  <input value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="https://..." className="m3-input" />
                </div>
              </div>
              <div className="m3-dialog-footer">
                <button type="button" onClick={() => setEditing(null)} className="m3-btn m3-btn-outlined">Cancel</button>
                <button type="submit" disabled={editSaving} className="m3-btn m3-btn-filled">
                  <Save size={15} /> {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
