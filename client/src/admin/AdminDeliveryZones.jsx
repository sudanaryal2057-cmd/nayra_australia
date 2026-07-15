import { useState, useEffect } from 'react';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const BLANK_FORM = { id: null, name: '', chargeNpr: '', isActive: true };

export default function AdminDeliveryZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(BLANK_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/delivery-zones/admin/all', 'staff').then(setZones).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNewForm = () => { setForm(BLANK_FORM); setError(null); setShowForm(true); };
  const openEditForm = (z) => {
    setForm({ id: z.id, name: z.name, chargeNpr: String(z.chargeNpr), isActive: z.isActive });
    setError(null);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || form.chargeNpr === '') {
      setError('Zone name and delivery charge are required.');
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await api.put(`/delivery-zones/${form.id}`, { name: form.name, chargeNpr: form.chargeNpr, isActive: form.isActive }, 'staff');
      } else {
        await api.post('/delivery-zones', { name: form.name, chargeNpr: form.chargeNpr }, 'staff');
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this delivery zone? Existing orders keep their recorded charge.')) return;
    await api.delete(`/delivery-zones/${id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Delivery zones</h1>
          <p style={styles.subtitle}>Set a different delivery charge for each area. Customers pick their area at checkout.</p>
        </div>
        <button onClick={openNewForm} style={styles.addBtn}>+ Add zone</button>
      </div>

      {loading ? <p>Loading…</p> : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Zone</span><span>Charge</span><span>Status</span><span></span>
          </div>
          {zones.map(z => (
            <div key={z.id} style={styles.tableRow}>
              <span style={{ fontWeight: 600 }}>{z.name}</span>
              <span className="price-mono">{formatNpr(z.chargeNpr)}</span>
              <span style={{ color: z.isActive ? 'var(--accent-dark)' : 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.85rem' }}>
                {z.isActive ? 'Active' : 'Hidden'}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => openEditForm(z)} style={styles.editBtn}>Edit</button>
                <button onClick={() => handleDelete(z.id)} style={styles.deleteBtn}>Delete</button>
              </div>
            </div>
          ))}
          {zones.length === 0 && <p style={styles.emptyText}>No delivery zones yet. Add your first one — e.g. "Kathmandu Valley".</p>}
        </div>
      )}

      {showForm && (
        <div style={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={handleSave} style={styles.modal}>
            <h2 style={styles.modalTitle}>{form.id ? 'Edit delivery zone' : 'New delivery zone'}</h2>

            <label style={styles.label}>Zone name
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={styles.input} placeholder="e.g. Kathmandu Valley" required />
            </label>

            <label style={styles.label}>Delivery charge (NPR)
              <input type="number" min="0" step="1" value={form.chargeNpr} onChange={e => setForm(f => ({ ...f, chargeNpr: e.target.value }))} style={styles.input} required />
            </label>

            {form.id && (
              <label style={styles.checkboxLabel}>
                <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
                Available at checkout
              </label>
            )}

            {error && <p style={styles.errorText}>{error}</p>}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => setShowForm(false)} style={styles.cancelBtn}>Cancel</button>
              <button type="submit" disabled={saving} style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving…' : 'Save zone'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, gap: 16 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 480 },
  addBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap' },
  table: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: 12, padding: '10px 18px', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' },
  tableRow: { display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid var(--border)', fontSize: '0.88rem' },
  editBtn: { background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
  deleteBtn: { background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
  emptyText: { padding: 18, color: 'var(--text-secondary)' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(16,24,32,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 },
  modal: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 28, width: 400, display: 'flex', flexDirection: 'column', gap: 14 },
  modalTitle: { fontSize: '1.15rem', marginBottom: 4 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.92rem' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600 },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem', margin: 0 },
  modalActions: { display: 'flex', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, background: 'transparent', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '11px 0', fontWeight: 600 },
  saveBtn: { flex: 1, background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '11px 0', fontWeight: 700 },
};
