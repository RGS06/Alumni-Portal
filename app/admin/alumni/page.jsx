'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Search, Edit2, Trash2, X, Save, ChevronLeft, ChevronRight, Check, AlertTriangle } from 'lucide-react';

const PAGE_SIZE = 15;
const ROLES = ['alumni', 'student', 'faculty', 'admin', 'superadmin'];
const DEPTS = ['Computer Science', 'E&C Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Information Science', 'Electrical Engineering', 'MBA', 'MCA'];

function EditModal({ profile, onClose, onSave }) {
  const [form, setForm] = useState({
    full_name: profile.full_name || '',
    department: profile.department || '',
    batch: profile.batch || '',
    role: profile.role || 'alumni',
    company: profile.company || '',
    job_title: profile.job_title || '',
    location: profile.location || '',
    linkedin_url: profile.linkedin_url || '',
    birthday: profile.birthday || '',
    bio: profile.bio || '',
    is_hall_of_fame: profile.is_hall_of_fame || false,
    hall_of_fame_reason: profile.hall_of_fame_reason || '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    const { error } = await supabase
      .from('profiles')
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq('id', profile.id);
    setSaving(false);
    if (error) {
      setMsg(`Error: ${error.message}`);
      return;
    }
    setMsg('Saved');
    setTimeout(() => {
      onSave();
      onClose();
    }, 600);
  };

  const renderField = (label, key, type = 'text', opts = null) => (
    <div className="m3-field">
      <label className="m3-label">{label}</label>
      {opts ? (
        <select value={form[key]} onChange={(e) => set(key, e.target.value)} className="m3-select">
          {opts.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea value={form[key]} onChange={(e) => set(key, e.target.value)} rows={3} className="m3-textarea" />
      ) : (
        <input type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} className="m3-input" />
      )}
    </div>
  );

  return (
    <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="m3-dialog" style={{ maxWidth: '640px' }}>
        <div className="m3-dialog-header">
          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--m3-on-surface)' }}>Edit Alumni Profile</h3>
          <button onClick={onClose} className="m3-icon-btn" aria-label="Close"><X size={18} /></button>
        </div>

        <div className="m3-dialog-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {renderField('Full Name', 'full_name')}
          {renderField('Role', 'role', 'text', ROLES)}
          {renderField('Department', 'department', 'text', DEPTS)}
          {renderField('Batch Year', 'batch')}
          {renderField('Company', 'company')}
          {renderField('Job Title', 'job_title')}
          {renderField('Location', 'location')}
          {renderField('LinkedIn URL', 'linkedin_url')}
          {renderField('Birthday', 'birthday', 'date')}
          <div style={{ gridColumn: '1 / -1' }}>{renderField('Bio', 'bio', 'textarea')}</div>

          <div className="m3-field" style={{ gridColumn: '1 / -1' }}>
            <label className="m3-label">Hall of Fame</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => set('is_hall_of_fame', !form.is_hall_of_fame)}
                className={`m3-btn m3-btn-sm ${form.is_hall_of_fame ? 'm3-btn-tonal' : 'm3-btn-outlined'}`}
              >
                {form.is_hall_of_fame && <Check size={14} />}
                {form.is_hall_of_fame ? 'In Hall of Fame' : 'Add to Hall of Fame'}
              </button>
            </div>
            {form.is_hall_of_fame && (
              <input
                type="text"
                value={form.hall_of_fame_reason}
                onChange={(e) => set('hall_of_fame_reason', e.target.value)}
                placeholder="Reason for recognition..."
                className="m3-input"
                style={{ marginTop: '8px' }}
              />
            )}
          </div>
        </div>

        <div className="m3-dialog-footer" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: msg.includes('Error') ? 'var(--m3-danger)' : 'var(--m3-success)', fontWeight: 600 }}>
            {msg}
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={onClose} className="m3-btn m3-btn-outlined">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="m3-btn m3-btn-filled">
              <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminAlumniPage() {
  const [profiles, setProfiles] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('profiles').select('*', { count: 'exact' });
    if (search.trim()) q = q.ilike('full_name', `%${search.trim()}%`);
    if (filterRole) q = q.eq('role', filterRole);
    q = q.order('created_at', { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    const { data, count } = await q;
    setProfiles(data || []);
    setTotal(count || 0);
    setLoading(false);
  }, [search, filterRole, page]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const handleDelete = async (id) => {
    setDeleting(true);
    await supabase.from('profiles').delete().eq('id', id);
    setDeleting(false);
    setDeleteTarget(null);
    fetchProfiles();
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="m3-page">
      <div className="m3-page-header">
        <div>
          <h1 className="m3-page-title">Alumni Profiles</h1>
          <p className="m3-page-subtitle">{total} total registered profiles</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="m3-card-compact" style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} style={{ position: 'absolute', left: '14px', color: 'var(--m3-muted)', pointerEvents: 'none' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder="Search alumni by name..."
            className="m3-input"
            style={{ paddingLeft: '40px' }}
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => { setFilterRole(e.target.value); setPage(0); }}
          className="m3-select"
          style={{ width: '180px' }}
        >
          <option value="">All Roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Data Table */}
      <div className="m3-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'var(--m3-surface-variant)', borderBottom: '1px solid var(--m3-outline)' }}>
                {['Name', 'Dept / Batch', 'Role', 'Company', 'Birthday', 'Actions'].map((h) => (
                  <th key={h} style={{
                    padding: '14px 18px', textAlign: h === 'Actions' ? 'right' : 'left',
                    fontSize: '0.72rem', fontWeight: 700, color: 'var(--m3-on-surface-variant)',
                    textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} style={{ padding: '14px 18px' }}>
                        <div style={{ height: '14px', background: 'var(--m3-surface-variant)', borderRadius: '6px' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : profiles.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--m3-muted)' }}>
                    No profiles found.
                  </td>
                </tr>
              ) : (
                profiles.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--m3-outline)' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--m3-on-surface)' }}>{p.full_name || '—'}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--m3-muted)', marginTop: '2px' }}>{p.id.slice(0, 8)}</div>
                    </td>
                    <td style={{ padding: '14px 18px', color: 'var(--m3-on-surface-variant)' }}>
                      <div>{p.department || '—'}</div>
                      {p.batch && <div style={{ fontSize: '0.75rem', color: 'var(--m3-primary)', fontWeight: 600 }}>Batch {p.batch}</div>}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <span className="m3-chip m3-chip-primary">{p.role || 'alumni'}</span>
                        {p.is_hall_of_fame && <span className="m3-chip m3-chip-gold">HoF</span>}
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px', color: 'var(--m3-on-surface-variant)', fontSize: '0.84rem' }}>
                      {p.job_title ? <div>{p.job_title}</div> : null}
                      {p.company ? <div style={{ fontSize: '0.76rem', color: 'var(--m3-muted)' }}>{p.company}</div> : (!p.job_title ? '—' : null)}
                    </td>
                    <td style={{ padding: '14px 18px', color: 'var(--m3-muted)', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                      {p.birthday ? new Date(p.birthday).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <button onClick={() => setSelectedProfile(p)} className="m3-icon-btn m3-icon-btn-outlined" title="Edit profile">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setDeleteTarget(p)} className="m3-icon-btn m3-icon-btn-danger" title="Delete profile">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ padding: '12px 18px', borderTop: '1px solid var(--m3-outline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--m3-surface)' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--m3-muted)', fontWeight: 600 }}>
              Page {page + 1} of {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="m3-icon-btn m3-icon-btn-outlined" aria-label="Previous page">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="m3-icon-btn m3-icon-btn-outlined" aria-label="Next page">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedProfile && (
        <EditModal profile={selectedProfile} onClose={() => setSelectedProfile(null)} onSave={fetchProfiles} />
      )}

      {deleteTarget && (
        <div className="m3-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setDeleteTarget(null); }}>
          <div className="m3-dialog" style={{ maxWidth: '400px' }}>
            <div className="m3-dialog-body" style={{ textAlign: 'center', padding: '28px 24px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--m3-danger-container)', color: 'var(--m3-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ margin: '0 0 8px', color: 'var(--m3-on-surface)' }}>Delete Profile?</h3>
              <p style={{ color: 'var(--m3-muted)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>
                This will permanently delete <strong>{deleteTarget.full_name}</strong>&apos;s profile. This action cannot be undone.
              </p>
            </div>
            <div className="m3-dialog-footer" style={{ justifyContent: 'center' }}>
              <button onClick={() => setDeleteTarget(null)} className="m3-btn m3-btn-outlined">Cancel</button>
              <button onClick={() => handleDelete(deleteTarget.id)} disabled={deleting} className="m3-btn m3-btn-danger-filled">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
