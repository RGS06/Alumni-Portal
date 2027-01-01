'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Plus, Edit2, Trash2, X, Save, Upload, Award, Users } from 'lucide-react';

const CATEGORIES = [
  { value: 'coordinator', label: 'Alumni Coordinator' },
  { value: 'executive', label: 'Core Committee' },
  { value: 'advisory', label: 'Advisory Board' },
  { value: 'board', label: 'Board Members' },
  { value: 'faculty', label: 'Faculty Coordinators' },
];

const INITIAL_SEED = [
  {
    category: 'coordinator',
    name: 'Mr. Ganesh U. G.',
    role: 'Institutional Alumni Coordinator',
    bio: 'Directing the complete lifecycle of alumni engagement at SMVITM, ensuring strategic goals are met across all technical departments with utmost dedication.',
    image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ganesh-U-G.webp',
    sort_order: 1,
  },
  { category: 'executive', name: 'Gagan G Prabhu', role: 'President', title: 'Developer and Team Lead', organization: 'SAP Labs India Pvt Ltd', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Gagan-G-prabhu.webp', sort_order: 1 },
  { category: 'executive', name: 'Bhuvanamitra S', role: 'Vice president', title: 'Geospatial Engineer', organization: 'SatSure, Bengaluru', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/BhuvanamitraS.webp', sort_order: 2 },
  { category: 'executive', name: 'Snehal V Rao', role: 'Secretary', title: 'Quantity Surveyor', organization: 'Simons and Associates, Udupi', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Snehal-V-Rao.webp', sort_order: 3 },
  { category: 'executive', name: 'Shreeraj Bhat', role: 'Joint Secretary', title: 'Technical Lead', organization: 'Cloudbox AI', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shreerajbhat.webp', sort_order: 4 },
  { category: 'executive', name: 'Ganesh U G', role: 'Treasurer', title: 'Assistant Professor', organization: 'Dept.of E &C, SMVITM, Bantakal', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ganesh-U-G.webp', sort_order: 5 },
  ...[
    { name: 'Rahul V Kotian', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Mr.-Rahul-Kotian.webp' },
    { name: 'Narasimha Pai', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Mr.-Narasimha-Pai.webp' },
    { name: 'Karthik A V', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Mr.-Karthik-A-V.webp' },
    { name: 'Deeksha D', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ms.-Deeksha-D.webp' },
    { name: 'Sushanth Sanil', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Mr.-Sushanth-Sanil.webp' },
  ].map((m, i) => ({ category: 'advisory', ...m, sort_order: i + 1 })),
  ...[
    { name: 'Ajesh', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ajesh.webp' },
    { name: 'Allen Jacob', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Allen-Jacob.webp' },
    { name: 'Alok M Shanbhag', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Alok-M-Shanbhag.webp' },
    { name: 'Ansuman', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ansuman.webp' },
    { name: 'Anurag Rao', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Anurag-Rao.webp' },
    { name: 'Ashwath Shetty', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ashwath-Shetty.webp' },
    { name: 'Chandana', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Chandana-1.webp' },
    { name: 'Devika Lakshmeesha', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Devika-Lakshmeesha.webp' },
    { name: 'Gautham Shet', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Gautham-Shet.webp' },
    { name: 'Hithesh Mendon', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Hithesh-Mendon.webp' },
    { name: 'Lahari Vaidya', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Lahari-Vaidya.webp' },
    { name: 'Nihal Shetty', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Nihal-Shetty.webp' },
    { name: 'Nikhil Acharya', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Nikhil-Acharya.webp' },
    { name: 'Nithishwar', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Nithishwar.webp' },
    { name: 'P Shivani', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/P-Shivani.webp' },
    { name: 'Pratham L Kamath', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Pratham-L-Kamath.webp' },
    { name: 'Roshan Kotian', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Roshan-Kotian.webp' },
    { name: 'Samanvitha Bhagavath', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Samanvitha-Bhagavath.webp' },
    { name: 'Sampath Kumar', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Sampath-Kumar.webp' },
    { name: 'Shankar Shenoy', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shankar-Shenoy.webp' },
    { name: 'Shilpa Shetty', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shilpa-Shetty.webp' },
    { name: 'Shishira Bhat', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shishira-Bhat.webp' },
    { name: 'Shreya Shetty', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shreya-Shetty.webp' },
    { name: 'Shrinath Patkar', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shrinath-Patkar.webp' },
    { name: 'Shrivathsa Bhat', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shrivathsa-Bhat.webp' },
    { name: 'Shrutha V Bhat', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Shrutha-V-Bhat.webp' },
  ].map((m, i) => ({ category: 'board', ...m, sort_order: i + 1 })),
  ...[
    { name: 'Aditya Kudva', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Aditya-Kudva.webp' },
    { name: 'Ganesh U G', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Ganesh-U-G-1.webp' },
    { name: 'Megha Rani', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Megha-Rani.webp' },
    { name: 'Preethi M', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Preethi-M.webp' },
    { name: 'Roshan S Kotian', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Roshan-S-Kotian.webp' },
    { name: 'Rukmini Bhat B', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Rukmini-Bhat-B.webp' },
    { name: 'Sarvesh S Rao', image_url: 'https://sode-edu.in/smvitm/wp-content/uploads/2026/04/Sarvesh-S-Rao.webp' },
  ].map((m, i) => ({ category: 'faculty', ...m, sort_order: i + 1 })),
];

const EMPTY_FORM = {
  category: 'executive',
  name: '',
  role: '',
  title: '',
  organization: '',
  bio: '',
  image_url: '',
  sort_order: 0,
  file: null,
};

export default function AdminLeadershipPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [modalMember, setModalMember] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const fetchMembers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('association_members')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMembers(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const uploadPhoto = async (file) => {
    const ext = file.name.split('.').pop();
    const path = `leadership/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('alumni-media')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data: { publicUrl } } = supabase.storage.from('alumni-media').getPublicUrl(path);
    return publicUrl;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modalMember?.name?.trim()) return;
    setSaving(true);

    try {
      let imageUrl = modalMember.image_url?.trim() || null;
      if (modalMember.file) {
        imageUrl = await uploadPhoto(modalMember.file);
      }

      const payload = {
        category: modalMember.category,
        name: modalMember.name.trim(),
        role: modalMember.role?.trim() || null,
        title: modalMember.title?.trim() || null,
        organization: modalMember.organization?.trim() || null,
        bio: modalMember.bio?.trim() || null,
        image_url: imageUrl,
        sort_order: Number(modalMember.sort_order) || 0,
      };

      if (modalMember.id) {
        const { error } = await supabase.from('association_members').update(payload).eq('id', modalMember.id);
        if (error) throw error;
        showToast('Member updated');
      } else {
        const { error } = await supabase.from('association_members').insert(payload);
        if (error) throw error;
        showToast('Member added');
      }

      setModalMember(null);
      fetchMembers();
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m) => {
    if (!confirm(`Remove ${m.name} from Association Leadership?`)) return;
    if (m.image_url?.includes('alumni-media')) {
      const path = m.image_url.split('/alumni-media/')[1];
      if (path) await supabase.storage.from('alumni-media').remove([path]);
    }
    const { error } = await supabase.from('association_members').delete().eq('id', m.id);
    if (!error) {
      showToast('Member removed');
      fetchMembers();
    }
  };

  const handleSeedInitial = async () => {
    if (!confirm(`Import all ${INITIAL_SEED.length} current association members into Supabase so you can edit them?`)) return;
    setSaving(true);
    const { error } = await supabase.from('association_members').insert(INITIAL_SEED);
    setSaving(false);
    if (error) {
      showToast(`Import failed: ${error.message}`);
    } else {
      showToast('All 44 members imported!');
      fetchMembers();
    }
  };

  const filtered = useMemo(() => {
    if (activeTab === 'all') return members;
    return members.filter((m) => m.category === activeTab);
  }, [members, activeTab]);

  const catLabel = (cat) => CATEGORIES.find((c) => c.value === cat)?.label || cat;

  return (
    <div className="m3-page">
      {toast && <div className="m3-snackbar">{toast}</div>}

      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Association Leadership</h1>
          <p className="m3-page-subtitle">
            Manage the Alumni Coordinator, Core Committee, Advisory Board, Board Members, and Faculty Coordinators.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {members.length === 0 && !loading && (
            <button onClick={handleSeedInitial} disabled={saving} className="m3-btn m3-btn-tonal">
              <Users size={16} /> Import Current 44 Members
            </button>
          )}
          <button
            onClick={() => setModalMember({ ...EMPTY_FORM, category: activeTab === 'all' ? 'executive' : activeTab })}
            className="m3-btn m3-btn-filled"
          >
            <Plus size={16} /> Add Member
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div className="m3-segmented">
          <button onClick={() => setActiveTab('all')} className={`m3-seg-btn ${activeTab === 'all' ? 'active' : ''}`}>
            All ({members.length})
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.value} onClick={() => setActiveTab(c.value)} className={`m3-seg-btn ${activeTab === c.value ? 'active' : ''}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="m3-card"><p style={{ color: 'var(--m3-muted)', margin: 0 }}>Loading members...</p></div>
      ) : filtered.length === 0 ? (
        <div className="m3-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <Award size={40} style={{ color: 'var(--m3-muted)', marginBottom: '12px', opacity: 0.6 }} />
          <h3 style={{ margin: '0 0 8px' }}>No members in database yet</h3>
          <p style={{ color: 'var(--m3-muted)', margin: '0 0 20px' }}>
            Click &ldquo;Import Current 44 Members&rdquo; to load the existing committee into the database, or add a new member manually.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {members.length === 0 && (
              <button onClick={handleSeedInitial} disabled={saving} className="m3-btn m3-btn-tonal">
                Import Current 44 Members
              </button>
            )}
            <button onClick={() => setModalMember({ ...EMPTY_FORM })} className="m3-btn m3-btn-filled">
              <Plus size={16} /> Add Member
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {filtered.map((m) => (
            <div key={m.id} className="m3-card-compact" style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              {m.image_url ? (
                <img src={m.image_url} alt={m.name} style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--m3-outline)' }} />
              ) : (
                <div style={{ width: '64px', height: '64px', borderRadius: '14px', background: 'var(--m3-primary-container)', color: 'var(--m3-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', flexShrink: 0 }}>
                  {m.name?.[0] || '?'}
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="m3-chip m3-chip-primary" style={{ marginBottom: '4px' }}>{catLabel(m.category)}</span>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--m3-on-surface)', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {m.name}
                </p>
                {m.role && (
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', fontWeight: 700, color: '#9a6b28' }}>{m.role}</p>
                )}
                {(m.title || m.organization) && (
                  <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: 'var(--m3-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {[m.title, m.organization].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                <button onClick={() => setModalMember({ ...m, role: m.role || '', title: m.title || '', organization: m.organization || '', bio: m.bio || '', image_url: m.image_url || '', file: null })} className="m3-icon-btn m3-icon-btn-outlined" title="Edit">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(m)} className="m3-icon-btn m3-icon-btn-danger" title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalMember && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setModalMember(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '560px' }}>
            <div className="m3-dialog-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                {modalMember.id ? 'Edit Association Member' : 'Add Association Member'}
              </h3>
              <button onClick={() => setModalMember(null)} className="m3-icon-btn" aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="m3-dialog-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div className="m3-field">
                  <label className="m3-label">Category *</label>
                  <select value={modalMember.category} onChange={(e) => setModalMember({ ...modalMember, category: e.target.value })} className="m3-select">
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div className="m3-field">
                  <label className="m3-label">Full Name *</label>
                  <input required value={modalMember.name} onChange={(e) => setModalMember({ ...modalMember, name: e.target.value })} placeholder="e.g. Mr. Ganesh U. G." className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Role / Designation</label>
                  <input value={modalMember.role} onChange={(e) => setModalMember({ ...modalMember, role: e.target.value })} placeholder="e.g. President, Treasurer, Coordinator" className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Job Title (Optional)</label>
                  <input value={modalMember.title} onChange={(e) => setModalMember({ ...modalMember, title: e.target.value })} placeholder="e.g. Assistant Professor" className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Organization / Dept (Optional)</label>
                  <input value={modalMember.organization} onChange={(e) => setModalMember({ ...modalMember, organization: e.target.value })} placeholder="e.g. SMVITM, Bantakal" className="m3-input" />
                </div>
                <div className="m3-field">
                  <label className="m3-label">Display Order</label>
                  <input type="number" value={modalMember.sort_order} onChange={(e) => setModalMember({ ...modalMember, sort_order: e.target.value })} className="m3-input" />
                </div>
                <div className="m3-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="m3-label">Upload Photo (Optional)</label>
                  <input type="file" ref={fileRef} accept="image/*" onChange={(e) => setModalMember({ ...modalMember, file: e.target.files[0] || null })} className="m3-input" style={{ padding: '7px 12px' }} />
                </div>
                <div className="m3-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="m3-label">Or Image URL</label>
                  <input value={modalMember.image_url} onChange={(e) => setModalMember({ ...modalMember, image_url: e.target.value })} placeholder="https://..." className="m3-input" />
                </div>
                <div className="m3-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="m3-label">Bio / Description (Coordinator)</label>
                  <textarea rows={3} value={modalMember.bio} onChange={(e) => setModalMember({ ...modalMember, bio: e.target.value })} placeholder="Short bio..." className="m3-textarea" />
                </div>
              </div>
              <div className="m3-dialog-footer">
                <button type="button" onClick={() => setModalMember(null)} className="m3-btn m3-btn-outlined">Cancel</button>
                <button type="submit" disabled={saving} className="m3-btn m3-btn-filled">
                  {modalMember.id ? <Save size={15} /> : <Upload size={15} />}
                  {saving ? 'Saving...' : modalMember.id ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
