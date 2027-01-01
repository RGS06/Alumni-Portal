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
      console.error('Error adding record:', err);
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
    if (error) {
      showToast('Failed to delete record.');
    } else {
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
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--accent-dark)' }}>Spotlights Manager</h1>
        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Upload new images directly or paste external URLs for Campus Visits and Eminent Educationists.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        {/* Form Container */}
        <div>
          <div style={{ background: 'white', borderRadius: '20px', padding: '1.75rem', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
            <h3 style={{ margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-dark)' }}>
              <Plus size={18} style={{ color: 'var(--primary-color)' }} /> Add Spotlight Image
            </h3>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={inputStyle}
                >
                  <option value="visit">Campus Visit</option>
                  <option value="educationist">Eminent Educationist</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Upload Image File</label>
                <input
                  type="file"
                  ref={fileRef}
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, file: e.target.files[0] || null })}
                  style={{ ...inputStyle, padding: '8px' }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Uploads directly to Supabase Storage</span>
              </div>

              <div>
                <label style={labelStyle}>Or External Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Batch Year (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 2018"
                  value={formData.batch_year}
                  onChange={(e) => setFormData({ ...formData, batch_year: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <button disabled={saving} type="submit" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                background: 'var(--primary-color)', color: 'white', border: 'none',
                padding: '0.85rem', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', marginTop: '0.25rem',
              }}>
                <Upload size={16} /> {saving ? 'Uploading...' : 'Add Spotlight Image'}
              </button>
            </form>
          </div>

          {records.length === 0 && !loading && (
            <div style={{ marginTop: '1.5rem', background: 'rgba(197, 144, 72, 0.1)', border: '1px solid #c59048', padding: '1.5rem', borderRadius: '16px' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--accent-dark)' }}>Initial Setup</h4>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                You currently have 0 records in the database. Import the 56 existing spotlight images?
              </p>
              <button onClick={handleMigrateOldData} disabled={saving} style={{ background: '#c59048', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, width: '100%' }}>
                Migrate 56 Old Records
              </button>
            </div>
          )}
        </div>

        {/* List Container */}
        <div style={{ background: 'white', borderRadius: '20px', padding: '1.75rem', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-dark)' }}>
              <ImageIcon size={18} style={{ color: 'var(--primary-color)' }} /> Manage Images ({filtered.length})
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[['all', 'All'], ['visit', 'Visits'], ['educationist', 'Educationists']].map(([k, lbl]) => (
                <button key={k} onClick={() => setFilter(k)} style={{
                  padding: '5px 12px', borderRadius: '999px', border: '1px solid var(--border-light)',
                  background: filter === k ? 'var(--primary-color)' : 'white',
                  color: filter === k ? 'white' : 'var(--text-muted)',
                  fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                }}>{lbl}</button>
              ))}
            </div>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No images found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '620px', overflowY: 'auto' }}>
              {filtered.map((r) => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', border: '1px solid #eee', borderRadius: '12px' }}>
                  <img src={r.image_url} alt="" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-dark)' }}>
                      {r.category === 'visit' ? 'Campus Visit' : 'Eminent Educationist'}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.image_url}
                    </p>
                    {r.batch_year && (
                      <span style={{ display: 'inline-block', background: '#f0f0f0', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', marginTop: '4px', fontWeight: 600 }}>
                        Batch {r.batch_year}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => setEditing({ ...r, batch_year: r.batch_year || '', newFile: null })}
                      title="Edit"
                      style={{ background: 'rgba(18,33,71,0.06)', border: 'none', color: 'var(--accent-dark)', borderRadius: '8px', cursor: 'pointer', padding: '0.5rem' }}
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(r)}
                      title="Delete"
                      style={{ background: 'rgba(220,38,38,0.08)', border: 'none', color: '#dc2626', borderRadius: '8px', cursor: 'pointer', padding: '0.5rem' }}
                    >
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
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}
        >
          <div style={{ background: 'white', borderRadius: '20px', maxWidth: '460px', width: '100%', padding: '1.75rem', position: 'relative' }}>
            <button onClick={() => setEditing(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <h3 style={{ margin: '0 0 1.25rem', color: 'var(--accent-dark)' }}>Edit Spotlight Image</h3>
            <form onSubmit={handleUpdate} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Category</label>
                <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} style={inputStyle}>
                  <option value="visit">Campus Visit</option>
                  <option value="educationist">Eminent Educationist</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Replace Image File (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setEditing({ ...editing, newFile: e.target.files[0] || null })} style={{ ...inputStyle, padding: '8px' }} />
              </div>
              <div>
                <label style={labelStyle}>Image URL</label>
                <input type="url" required value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Batch Year</label>
                <input type="text" value={editing.batch_year} onChange={(e) => setEditing({ ...editing, batch_year: e.target.value })} style={inputStyle} />
              </div>
              <button type="submit" disabled={editSaving} style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                background: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.8rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer',
              }}>
                <Save size={16} /> {editSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '5px' };
const inputStyle = {
  padding: '10px 14px', border: '1.5px solid var(--border-light)', borderRadius: '10px',
  outline: 'none', fontSize: '0.88rem', fontFamily: 'var(--font-body)',
  color: 'var(--text-dark)', width: '100%', boxSizing: 'border-box', background: 'var(--bg-light)',
};
