import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/categories').then(setCategories).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(null);
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await api.post('/categories', { name: newName }, 'staff');
      setNewName('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await api.put(`/categories/${id}`, { name: editName }, 'staff');
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Remove "${cat.name}"? Products in this category will keep their other details but lose this category tag — they won't be deleted.`)) return;
    await api.delete(`/categories/${cat.id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Categories</h1>
          <p style={styles.subtitle}>These show as filter chips on your storefront (e.g. "Kids", "Sunglasses"). Rename or remove any of them anytime.</p>
        </div>
      </div>

      <form onSubmit={handleAdd} style={styles.addForm}>
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="e.g. Reading Glasses"
          style={styles.input}
        />
        <button type="submit" disabled={saving || !newName.trim()} style={styles.addBtn}>+ Add category</button>
      </form>

      {error && <p style={styles.errorText}>{error}</p>}

      {loading ? <p>Loading…</p> : (
        <div style={styles.list}>
          {categories.map(cat => (
            <div key={cat.id} style={styles.row}>
              {editingId === cat.id ? (
                <>
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    style={styles.editInput}
                    autoFocus
                  />
                  <div style={styles.rowActions}>
                    <button onClick={() => saveEdit(cat.id)} disabled={saving} style={styles.saveBtn}>Save</button>
                    <button onClick={cancelEdit} style={styles.cancelBtn}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <span style={styles.catName}>{cat.name}</span>
                  <div style={styles.rowActions}>
                    <button onClick={() => startEdit(cat)} style={styles.editBtn}>Rename</button>
                    <button onClick={() => handleDelete(cat)} style={styles.deleteBtn}>Remove</button>
                  </div>
                </>
              )}
            </div>
          ))}
          {categories.length === 0 && <p style={styles.emptyText}>No categories yet. Add your first one above (e.g. "Sunglasses").</p>}
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { marginBottom: 20 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 480 },
  addForm: { display: 'flex', gap: 10, marginBottom: 20 },
  input: { flex: 1, border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 14px', fontSize: '0.92rem', maxWidth: 320 },
  addBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 700, fontSize: '0.88rem' },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem', marginBottom: 12 },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 16px' },
  catName: { fontWeight: 600, fontSize: '0.92rem' },
  editInput: { flex: 1, border: '1px solid var(--accent)', borderRadius: 6, padding: '7px 12px', fontSize: '0.9rem', maxWidth: 280 },
  rowActions: { display: 'flex', gap: 8 },
  editBtn: { background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
  deleteBtn: { background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
  saveBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 700 },
  cancelBtn: { background: 'transparent', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 14px', fontSize: '0.8rem', fontWeight: 600 },
  emptyText: { color: 'var(--text-secondary)' },
};
