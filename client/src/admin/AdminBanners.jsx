import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/banners/admin/all', 'staff').then(setBanners).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(null);
    if (!imageFile) {
      setError('Please choose a banner image.');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      if (title) fd.append('title', title);
      if (subtitle) fd.append('subtitle', subtitle);
      if (linkUrl) fd.append('linkUrl', linkUrl);
      fd.append('sortOrder', String(banners.length));
      await api.postForm('/banners', fd, 'staff');
      setImageFile(null);
      setTitle('');
      setSubtitle('');
      setLinkUrl('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b) => {
    await api.put(`/banners/${b.id}`, { isActive: !b.isActive }, 'staff');
    load();
  };

  const moveBanner = async (b, direction) => {
    const idx = banners.findIndex(x => x.id === b.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= banners.length) return;
    const other = banners[swapIdx];
    await Promise.all([
      api.put(`/banners/${b.id}`, { sortOrder: other.sortOrder }, 'staff'),
      api.put(`/banners/${other.id}`, { sortOrder: b.sortOrder }, 'staff'),
    ]);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await api.delete(`/banners/${id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Homepage banners</h1>
          <p style={styles.subtitle}>These images slide automatically at the top of your homepage. Add 3–4 for a good carousel effect.</p>
        </div>
      </div>

      <form onSubmit={handleAdd} style={styles.form}>
        <h3 style={styles.formTitle}>Add a banner</h3>
        <label style={styles.label}>Banner image (wide, e.g. 1600×500px works best)
          <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={styles.fileInput} required />
        </label>
        <div style={styles.row2}>
          <label style={styles.label}>Title (optional)
            <input value={title} onChange={e => setTitle(e.target.value)} style={styles.input} placeholder="e.g. Summer Sale" />
          </label>
          <label style={styles.label}>Subtitle (optional)
            <input value={subtitle} onChange={e => setSubtitle(e.target.value)} style={styles.input} placeholder="e.g. Up to 30% off" />
          </label>
        </div>
        <label style={styles.label}>Link URL (optional — where it goes when clicked)
          <input value={linkUrl} onChange={e => setLinkUrl(e.target.value)} style={styles.input} placeholder="e.g. /product/12" />
        </label>
        {error && <p style={styles.errorText}>{error}</p>}
        <button type="submit" disabled={saving} style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }}>{saving ? 'Uploading…' : 'Add banner'}</button>
      </form>

      {loading ? <p>Loading…</p> : (
        <div style={styles.list}>
          {banners.map((b, i) => (
            <div key={b.id} style={styles.bannerRow}>
              <img src={b.imageUrl} alt={b.title || 'Banner'} style={styles.thumb} />
              <div style={styles.bannerInfo}>
                <span style={styles.bannerTitle}>{b.title || <em style={{ color: 'var(--text-tertiary)' }}>No title</em>}</span>
                <span style={styles.bannerSubtitle}>{b.subtitle}</span>
              </div>
              <span style={{ color: b.isActive ? 'var(--accent-dark)' : 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.82rem' }}>
                {b.isActive ? 'Showing' : 'Hidden'}
              </span>
              <div style={styles.bannerActions}>
                <button onClick={() => moveBanner(b, 'up')} disabled={i === 0} style={styles.smallIconBtn}>↑</button>
                <button onClick={() => moveBanner(b, 'down')} disabled={i === banners.length - 1} style={styles.smallIconBtn}>↓</button>
                <button onClick={() => toggleActive(b)} style={styles.editBtn}>{b.isActive ? 'Hide' : 'Show'}</button>
                <button onClick={() => handleDelete(b.id)} style={styles.deleteBtn}>Delete</button>
              </div>
            </div>
          ))}
          {banners.length === 0 && <p style={styles.emptyText}>No banners yet. Add your first one above.</p>}
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { marginBottom: 24 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 480 },
  form: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14 },
  formTitle: { fontSize: '1rem' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem' },
  fileInput: { fontSize: '0.85rem' },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem' },
  saveBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '11px 0', fontWeight: 700, alignSelf: 'flex-start', paddingLeft: 24, paddingRight: 24 },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  bannerRow: { display: 'grid', gridTemplateColumns: '120px 1fr auto auto', alignItems: 'center', gap: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 14 },
  thumb: { width: 120, height: 50, objectFit: 'cover', borderRadius: 6, background: 'var(--surface-alt)' },
  bannerInfo: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  bannerTitle: { fontWeight: 600, fontSize: '0.9rem' },
  bannerSubtitle: { fontSize: '0.8rem', color: 'var(--text-secondary)' },
  bannerActions: { display: 'flex', gap: 6, alignItems: 'center' },
  smallIconBtn: { background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, width: 30, height: 30, fontSize: '0.85rem' },
  editBtn: { background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600 },
  deleteBtn: { background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600 },
  emptyText: { color: 'var(--text-secondary)' },
};
