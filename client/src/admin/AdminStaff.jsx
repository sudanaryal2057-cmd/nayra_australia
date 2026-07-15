import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useStaffAuth } from '../context/StaffAuthContext';

export default function AdminStaff() {
  const { staff: currentStaff } = useStaffAuth();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/staff', 'staff').then(setStaffList).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await api.post('/staff', form, 'staff');
      setForm({ name: '', email: '', password: '', role: 'staff' });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this staff account? They will no longer be able to log in.')) return;
    await api.delete(`/staff/${id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <h1 style={styles.title}>Staff accounts</h1>
        <button onClick={() => setShowForm(s => !s)} style={styles.addBtn}>{showForm ? 'Cancel' : '+ Add staff'}</button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} style={styles.form}>
          <div style={styles.row3}>
            <label style={styles.label}>Name
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={styles.input} required />
            </label>
            <label style={styles.label}>Email
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={styles.input} required />
            </label>
            <label style={styles.label}>Password
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} style={styles.input} required minLength={6} />
            </label>
          </div>
          <label style={styles.checkboxLabel}>
            <input type="checkbox" checked={form.role === 'owner'} onChange={e => setForm(f => ({ ...f, role: e.target.checked ? 'owner' : 'staff' }))} />
            Grant owner permissions (can manage staff accounts)
          </label>
          {error && <p style={styles.errorText}>{error}</p>}
          <button type="submit" disabled={saving} style={styles.saveBtn}>{saving ? 'Adding…' : 'Add staff member'}</button>
        </form>
      )}

      {loading ? <p>Loading…</p> : (
        <div style={styles.table}>
          {staffList.map(s => (
            <div key={s.id} style={styles.row}>
              <div>
                <div style={styles.staffName}>{s.name} {s.id === currentStaff.id && <span style={styles.youTag}>(you)</span>}</div>
                <div style={styles.staffEmail}>{s.email}</div>
              </div>
              <span style={styles.roleTag(s.role)}>{s.role}</span>
              {s.id !== currentStaff.id && (
                <button onClick={() => handleRemove(s.id)} style={styles.removeBtn}>Remove</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: '1.5rem' },
  addBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, fontSize: '0.9rem' },
  form: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14 },
  row3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 500 },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem' },
  saveBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '11px 0', fontWeight: 700, alignSelf: 'flex-start', paddingLeft: 24, paddingRight: 24 },
  table: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  row: { display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', borderBottom: '1px solid var(--border)' },
  staffName: { fontWeight: 600, fontSize: '0.92rem' },
  youTag: { color: 'var(--text-secondary)', fontWeight: 400, fontSize: '0.8rem' },
  staffEmail: { fontSize: '0.8rem', color: 'var(--text-secondary)' },
  roleTag: (role) => ({
    marginLeft: 'auto', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
    padding: '3px 10px', borderRadius: 20, background: role === 'owner' ? 'var(--accent-light)' : 'var(--surface-alt)',
    color: role === 'owner' ? 'var(--accent-dark)' : 'var(--text-secondary)',
  }),
  removeBtn: { background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
};
