'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Trash2, Plus, Image as ImageIcon, Upload, Edit2, X, Save } from 'lucide-react';

export default function AdminSpotlights() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({ category: 'visit', image_url: '', batch_year: '', file: null });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('spotlights')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('Error fetching spotlights:', error);
    else setRecords(data || []);
    setLoading(false);
  };

  const uploadFileToStorage = async (file) => {
    const ext = file.name.split('.').pop();
    const path = `spotlights/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('alumni-media')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data: { publicUrl } } = supabase.storage.from('alumni-media').getPublicUrl(path);
    return publicUrl;
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.file && !formData.image_url.trim()) {
      showToast('Please upload an image file or enter an image URL.');
      return;
    }
    setSaving(true);

    try {
      let finalUrl = formData.image_url.trim();
      if (formData.file) {
        finalUrl = await uploadFileToStorage(formData.file);
      }

      const { error } = await supabase.from('spotlights').insert([
        {
          category: formData.category,
          image_url: finalUrl,
          batch_year: formData.batch_year.trim() || null,
        },
      ]);

      if (error) throw error;
      setFormData({ category: 'visit', image_url: '', batch_year: '', file: null });
      if (fileRef.current) fileRef.current.value = '';
      showToast('Spotlight image added');
      fetchRecords();
    } catch (err) {
      showToast(`Failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setEditSaving(true);
    try {
      let finalUrl = editing.image_url.trim();
      if (editing.newFile) {
        finalUrl = await uploadFileToStorage(editing.newFile);
      }
      const { error } = await supabase
        .from('spotlights')
        .update({
          category: editing.category,
          image_url: finalUrl,
          batch_year: editing.batch_year?.trim() || null,
        })
        .eq('id', editing.id);

      if (error) throw error;
      setEditing(null);
      showToast('Spotlight updated');
      fetchRecords();
    } catch (err) {
      showToast(`Update failed: ${err.message}`);
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async (record) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    if (record.image_url?.includes('alumni-media')) {
      const path = record.image_url.split('/alumni-media/')[1];
      if (path) await supabase.storage.from('alumni-media').remove([path]);
    }
    const { error } = await supabase.from('spotlights').delete().eq('id', record.id);
    if (error) showToast('Failed to delete record.');
    else {
      showToast('Image deleted');
      fetchRecords();
    }
  };

  const handleMigrateOldData = async () => {
    const visits = [
      'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Christan.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Deviprasad.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ganesh-Hatwar.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Jathin.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Dhiraj-Jogi.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Kishor.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Srinivas-and-shreesha.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Shivaprasad.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Vineeth-Sampath-and-others.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Nikhil-Shetty.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Priyanka-K-P.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Rakshith-Alva.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Shreesha.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Shreya-Shetty.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Srinath-Patkar.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Vaishakh.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Suhas.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Rashmitha.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Niveditha.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Gautham-Shet.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Sukitha.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Chidanand.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Dhanish-Shastri.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ratnashree-and-others.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Akarsh.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Dhanraj-Ranjani.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Sridhar.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Deepthi-guruprasad.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Preetham-rohan-pavan.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Srihari.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Claton.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ashwath-Shetty.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Adith-Holla.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Sinchana.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Usha-H.webp', 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Vidisha-P-Shet.webp',
    ].map((url) => ({ category: 'visit', image_url: url, batch_year: null }));

    const eduImages = [
      { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-Puneeth-Acharya.webp', year: '2021' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ms._VAISHALI_BANGERA.webp', year: '2020' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-HITHESH-MENDON.webp', year: '2019' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Dr.-Krishnaraj-Chadaga.webp', year: '2018' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Chandana.webp', year: '2017' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ms.-LAHARI-VAIDYA.webp', year: '2017' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-Shreenidhi-H-Bhat.webp', year: '2016' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/SHANKAR-SHENOY.webp', year: '2016' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/AJESH.webp', year: '2016' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Lavanya.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-Bhargav.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-GANESH-U-G.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Mr.-ROSHAN-S-KOTIAN.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ms._Ramyashree.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Musica_Supriya.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Prathwin-raj.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Anusha-B-Rao.webp', year: '2015' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Ms.-HARSHITHA-BHAT.webp', year: '2014' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Shwetha-Kamath.webp', year: '2014' }, { url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/05/Amrutha-Bhat.webp', year: '2014' },
    ].map((item) => ({ category: 'educationist', image_url: item.url, batch_year: item.year }));

    const allRecords = [...visits, ...eduImages];
    if (confirm('This will migrate all 56 hardcoded images to the database. Proceed?')) {
      setSaving(true);
      const { error } = await supabase.from('spotlights').insert(allRecords);
      if (error) showToast('Migration failed: ' + error.message);
      else {
        showToast('Migration successful!');
        fetchRecords();
      }
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return records;
    return records.filter((r) => r.category === filter);
  }, [records, filter]);

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Spotlights Manager</h1>
          <p className="m3-page-subtitle">Upload new images or paste external URLs for Campus Visits and Eminent Educationists.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* Left: Add Form */}
        <div>
          <div className="m3-card">
            <h3 style={{ margin: '0 0 18px', fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} style={{ color: 'var(--m3-primary)' }} /> Add Spotlight Image
            </h3>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="m3-field">
                <label className="m3-label">Category</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="m3-select">
                  <option value="visit">Campus Visit</option>
                  <option value="educationist">Eminent Educationist</option>
                </select>
              </div>

              <div className="m3-field">
                <label className="m3-label">Upload Image File</label>
                <input
                  type="file"
                  ref={fileRef}
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, file: e.target.files[0] || null })}
                  className="m3-input"
                  style={{ padding: '7px 12px' }}
                />
              </div>

              <div className="m3-field">
                <label className="m3-label">Or External Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="m3-input"
                />
              </div>

              <div className="m3-field">
                <label className="m3-label">Batch Year (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 2018"
                  value={formData.batch_year}
                  onChange={(e) => setFormData({ ...formData, batch_year: e.target.value })}
                  className="m3-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
                <button disabled={saving} type="submit" className="m3-btn m3-btn-filled" style={{ width: '100%' }}>
                  <Upload size={16} /> {saving ? 'Uploading...' : 'Add Spotlight Image'}
                </button>
              </div>
            </form>
          </div>

          {records.length === 0 && !loading && (
            <div className="m3-card" style={{ marginTop: '16px', background: 'var(--m3-secondary-container)', borderColor: 'rgba(197,144,72,0.4)' }}>
              <h4 style={{ margin: '0 0 6px', color: 'var(--m3-on-surface)' }}>Initial Setup</h4>
              <p style={{ margin: '0 0 14px', fontSize: '0.85rem', color: 'var(--m3-on-surface-variant)' }}>
                Import the 56 existing spotlight images into the database?
              </p>
              <button onClick={handleMigrateOldData} disabled={saving} className="m3-btn m3-btn-filled" style={{ width: '100%', background: '#9a6b28' }}>
                Migrate 56 Old Records
              </button>
            </div>
          )}
        </div>

        {/* Right: Manage List */}
        <div className="m3-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ImageIcon size={18} style={{ color: 'var(--m3-primary)' }} /> Gallery ({filtered.length})
            </h3>
            <div className="m3-segmented">
              {[['all', 'All'], ['visit', 'Visits'], ['educationist', 'Educationists']].map(([k, lbl]) => (
                <button key={k} onClick={() => setFilter(k)} className={`m3-seg-btn ${filter === k ? 'active' : ''}`}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p style={{ color: 'var(--m3-muted)' }}>Loading...</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: 'var(--m3-muted)', textAlign: 'center', padding: '2rem 0' }}>No images found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '620px', overflowY: 'auto' }}>
              {filtered.map((r) => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px', border: '1px solid var(--m3-outline)', borderRadius: '14px' }}>
                  <img src={r.image_url} alt="" style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="m3-chip m3-chip-primary">{r.category === 'visit' ? 'Campus Visit' : 'Educationist'}</span>
                      {r.batch_year && <span className="m3-chip m3-chip-neutral">Batch {r.batch_year}</span>}
                    </div>
                    <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'var(--m3-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.image_url}
                    </p>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <button onClick={() => setEditing({ ...r, batch_year: r.batch_year || '', newFile: null })} className="m3-icon-btn m3-icon-btn-outlined" title="Edit">
                      <Edit2 size={15} />
                    </button>
                    <button onClick={() => handleDelete(r)} className="m3-icon-btn m3-icon-btn-danger" title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '460px' }}>
            <div className="m3-dialog-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Edit Spotlight Image</h3>
              <button onClick={() => setEditing(null)} className="m3-icon-btn" aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="m3-dialog-body" style={{ display: 'grid', gap: '16px' }}>
                <div className="m3-field">
                  <label className="m3-label">Category</label>
                  <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="m3-select">
                    <option value="visit">Campus Visit</option>
                    <option value="educationist">Eminent Educationist</option>
                  </select>
                </div>
                <div className="m3-field">
                  <label className="m3-label">Replace Image File (Optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => setEditing({ ...editing, newFile: e.target.files[0] || null })} className="m3-input" style={{ padding: '7px 12px' }} />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Image URL</label>
                  <input type="url" required value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Batch Year</label>
                  <input type="text" value={editing.batch_year} onChange={(e) => setEditing({ ...editing, batch_year: e.target.value })} className="m3-input" />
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
