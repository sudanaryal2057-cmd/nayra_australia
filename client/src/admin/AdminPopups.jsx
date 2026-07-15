import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export default function AdminPopups() {
  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/popups/admin/all', 'staff').then(setPopups).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const fd = new FormData();
      if (imageFile) fd.append('image', imageFile);
      if (title) fd.append('title', title);
      if (message) fd.append('message', message);
      if (linkUrl) fd.append('linkUrl', linkUrl);
      await api.postForm('/popups', fd, 'staff');
      setImageFile(null);
      setTitle('');
      setMessage('');
      setLinkUrl('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p) => {
    await api.put(`/popups/${p.id}`, { isActive: !p.isActive }, 'staff');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this popup?')) return;
    await api.delete(`/popups/${id}`, 'staff');
    load();
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Popup offer</h1>
          <p style={styles.subtitle}>Shows once per visit on the homepage. Only the most recent "showing" popup appears to customers.</p>
        </div>
      </div>

      <form onSubmit={handleAdd} style={styles.form}>
        <h3 style={styles.formTitle}>Create a popup</h3>
        <label style={styles.label}>Image (optional)
          <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={styles.fileInput} />
        </label>
        <label style={styles.label}>Title
          <input value={title} onChange={e => setTitle(e.target.value)} style={styles.input} placeholder="e.g. Flat 20% off" />
        </label>
        <label style={styles.label}>Message
          <textarea value={message} onChange={e => setMessage(e.target.value)} style={{ ...styles.input, height: 70, resize: 'vertical' }} placeholder="e.g. On all sunglasses this week only." />
        </label>
        <label style={styles.label}>Link (optional — where "Shop now" goes, e.g. /?category=2)
          <input value={linkUrl} onChange={e => setLinkUrl(e.target.value)} style={styles.input} placeholder="/" />
        </label>
        {error && <p style={styles.errorText}>{error}</p>}
        <button type="submit" disabled={saving} style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving…' : 'Create popup'}</button>
      </form>

      {loading ? <p>Loading…</p> : (
        <div style={styles.list}>
          {popups.map(p => (
            <div key={p.id} style={styles.popupRow}>
              {p.imageUrl ? <img src={p.imageUrl} alt={p.title || 'Popup'} style={styles.thumb} /> : <div style={styles.thumbPlaceholder} />}
              <div style={styles.popupInfo}>
                <span style={styles.popupTitleText}>{p.title || <em style={{ color: 'var(--text-tertiary)' }}>No title</em>}</span>
                <span style={styles.popupMessage}>{p.message}</span>
              </div>
              <span style={{ color: p.isActive ? 'var(--accent-dark)' : 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.82rem' }}>
                {p.isActive ? 'Showing' : 'Hidden'}
              </span>
              <div style={styles.popupActions}>
                <button onClick={() => toggleActive(p)} style={styles.editBtn}>{p.isActive ? 'Hide' : 'Show'}</button>
                <button onClick={() => handleDelete(p.id)} style={styles.deleteBtn}>Delete</button>
              </div>
            </div>
          ))}
          {popups.length === 0 && <p style={styles.emptyText}>No popups yet. Create your first one above.</p>}
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { marginBottom: 24 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 480 },
  form: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 480 },
  formTitle: { fontSize: '1rem' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem' },
  fileInput: { fontSize: '0.85rem' },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem' },
  saveBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '11px 0', fontWeight: 700, alignSelf: 'flex-start', paddingLeft: 24, paddingRight: 24 },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  popupRow: { display: 'grid', gridTemplateColumns: '80px 1fr auto auto', alignItems: 'center', gap: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 14 },
  thumb: { width: 80, height: 50, objectFit: 'cover', borderRadius: 6, background: 'var(--surface-alt)' },
  thumbPlaceholder: { width: 80, height: 50, borderRadius: 6, background: 'var(--surface-alt)' },
  popupInfo: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  popupTitleText: { fontWeight: 600, fontSize: '0.9rem' },
  popupMessage: { fontSize: '0.8rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  popupActions: { display: 'flex', gap: 6, alignItems: 'center' },
  editBtn: { background: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 6, padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600 },
  deleteBtn: { background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', borderRadius: 6, padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600 },
  emptyText: { color: 'var(--text-secondary)' },
};
