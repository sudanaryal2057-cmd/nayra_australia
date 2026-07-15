import { useState, useEffect } from 'react';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const BLANK_FORM = { id: null, name: '', description: '', categoryId: '', priceNpr: '', discountPercent: '0', stock: '0', isActive: true, isBestSeller: false };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(BLANK_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/products/admin/all', 'staff').then(setProducts).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    api.get('/categories').then(setCategories).catch(() => {});
  }, []);

  const openNewForm = () => { setForm(BLANK_FORM); setImageFile(null); setError(null); setShowForm(true); };
  const openEditForm = (p) => {
    setForm({ id: p.id, name: p.name, description: p.description || '', categoryId: p.categoryId || '', priceNpr: String(p.priceNpr), discountPercent: String(p.discountPercent), stock: String(p.stock), isActive: p.isActive, isBestSeller: p.isBestSeller });
    setImageFile(null);
    setError(null);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.priceNpr) {
      setError('Name and price are required.');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      if (form.categoryId) fd.append('categoryId', form.categoryId);
      fd.append('priceNpr', form.priceNpr);
      fd.append('discountPercent', form.discountPercent || '0');
      fd.append('stock', form.stock || '0');
      fd.append('isActive', String(form.isActive));
      fd.append('isBestSeller', String(form.isBestSeller));
      if (imageFile) fd.append('image', imageFile);

      if (form.id) {
        await api.putForm(`/products/${form.id}`, fd, 'staff');
      } else {
        await api.postForm('/products', fd, 'staff');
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
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    await api.delete(`/products/${id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <h1 style={styles.title}>Products</h1>
        <button onClick={openNewForm} style={styles.addBtn}>+ Add product</button>
      </div>

      {loading ? <p>Loading…</p> : (
        <div style={styles.grid}>
          {products.map(p => (
            <div key={p.id} style={styles.card}>
              <div style={styles.imageWrap}>
                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} style={styles.image} /> : <div style={styles.noImage}>No photo</div>}
                {!p.isActive && <span style={styles.hiddenTag}>Hidden</span>}
                {p.isBestSeller && <span style={styles.bestSellerTag}>Best seller</span>}
              </div>
              <div style={styles.cardBody}>
                <span style={styles.cardName}>{p.name}</span>
                <div style={styles.cardPriceRow}>
                  <span className="price-mono">{formatNpr(p.finalPriceNpr)}</span>
                  {p.discountPercent > 0 && <span style={styles.discountChip}>-{p.discountPercent}%</span>}
                </div>
                <span style={styles.stockText}>{p.stock} in stock</span>
                <div style={styles.cardActions}>
                  <button onClick={() => openEditForm(p)} style={styles.editBtn}>Edit</button>
                  <button onClick={() => handleDelete(p.id)} style={styles.deleteBtn}>Delete</button>
                </div>
              </div>
            </div>
          ))}
          {products.length === 0 && <p style={styles.emptyText}>No products yet. Add your first one.</p>}
        </div>
      )}

      {showForm && (
        <div style={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={handleSave} style={styles.modal}>
            <h2 style={styles.modalTitle}>{form.id ? 'Edit product' : 'New product'}</h2>

            <label style={styles.label}>Name
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={styles.input} required />
            </label>

            <label style={styles.label}>Description
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ ...styles.input, height: 64, resize: 'vertical' }} />
            </label>

            <label style={styles.label}>Category
              <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} style={styles.input}>
                <option value="">— None —</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>

            <div style={styles.row2}>
              <label style={styles.label}>Price (NPR)
                <input type="number" min="0" step="1" value={form.priceNpr} onChange={e => setForm(f => ({ ...f, priceNpr: e.target.value }))} style={styles.input} required />
              </label>
              <label style={styles.label}>Discount (%)
                <input type="number" min="0" max="90" value={form.discountPercent} onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))} style={styles.input} />
              </label>
            </div>

            <label style={styles.label}>Stock quantity
              <input type="number" min="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} style={styles.input} />
            </label>

            <label style={styles.label}>Product photo
              <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={styles.fileInput} />
            </label>

            <label style={styles.checkboxLabel}>
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
              Visible on storefront
            </label>

            <label style={styles.checkboxLabel}>
              <input type="checkbox" checked={form.isBestSeller} onChange={e => setForm(f => ({ ...f, isBestSeller: e.target.checked }))} />
              Mark as Best Seller (shows in homepage "Best sellers" row)
            </label>

            {error && <p style={styles.errorText}>{error}</p>}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => setShowForm(false)} style={styles.cancelBtn}>Cancel</button>
              <button type="submit" disabled={saving} style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving…' : 'Save product'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: '1.5rem' },
  addBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 18px', fontWeight: 700, fontSize: '0.9rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  imageWrap: { position: 'relative', aspectRatio: '4/3', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  noImage: { color: 'var(--text-secondary)', fontSize: '0.8rem' },
  hiddenTag: { position: 'absolute', top: 8, left: 8, background: 'var(--danger)', color: 'white', fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4 },
  bestSellerTag: { position: 'absolute', top: 8, right: 8, background: 'var(--surface-dark)', color: 'white', fontSize: '0.62rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4 },
  cardBody: { padding: 14, display: 'flex', flexDirection: 'column', gap: 6 },
  cardName: { fontWeight: 600, fontSize: '0.92rem' },
  cardPriceRow: { display: 'flex', gap: 8, alignItems: 'center' },
  discountChip: { fontSize: '0.7rem', background: 'var(--danger)', color: 'white', padding: '2px 6px', borderRadius: 4, fontWeight: 700 },
  stockText: { fontSize: '0.78rem', color: 'var(--text-secondary)' },
  cardActions: { display: 'flex', gap: 8, marginTop: 8 },
  editBtn: { flex: 1, background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '7px 0', fontSize: '0.8rem', fontWeight: 600 },
  deleteBtn: { flex: 1, background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '7px 0', fontSize: '0.8rem', fontWeight: 600 },
  emptyText: { color: 'var(--text-secondary)' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(16,24,32,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 },
  modal: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 28, width: 440, maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 },
  modalTitle: { fontSize: '1.2rem', marginBottom: 4 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.92rem', background: 'var(--surface)' },
  fileInput: { fontSize: '0.85rem' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 600 },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem', margin: 0 },
  modalActions: { display: 'flex', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, background: 'transparent', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '11px 0', fontWeight: 600 },
  saveBtn: { flex: 1, background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '11px 0', fontWeight: 700 },
};
