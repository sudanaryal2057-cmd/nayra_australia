import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminAbout() {
  const { refresh } = useSettings();
  const [form, setForm] = useState({
    aboutTitle: '',
    aboutBody: '',
    aboutMissionTitle: '',
    aboutMissionBody: '',
    aboutImageUrl: null,
    aboutStat1Number: '',
    aboutStat1Label: '',
    aboutStat1Sub: '',
    aboutStat2Number: '',
    aboutStat2Label: '',
    aboutStat2Sub: '',
    aboutStat3Number: '',
    aboutStat3Label: '',
    aboutStat3Sub: '',
    aboutValuesTitle: '',
    aboutValues: '[]',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api.get('/settings').then(data => {
      setForm(f => ({
        ...f,
        ...data,
        aboutValues: Array.isArray(data.aboutValues) ? JSON.stringify(data.aboutValues, null, 2) : (data.aboutValues || '[]'),
      }));
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      let valuesPayload = [];
      const trimmedValues = (form.aboutValues || '').trim();
      if (trimmedValues) {
        const parsed = JSON.parse(trimmedValues);
        if (!Array.isArray(parsed)) throw new Error('Values list must be an array.');
        valuesPayload = parsed;
      }

      await api.put('/settings', {
        aboutTitle: form.aboutTitle,
        aboutBody: form.aboutBody,
        aboutMissionTitle: form.aboutMissionTitle,
        aboutMissionBody: form.aboutMissionBody,
        aboutStat1Number: form.aboutStat1Number,
        aboutStat1Label: form.aboutStat1Label,
        aboutStat1Sub: form.aboutStat1Sub,
        aboutStat2Number: form.aboutStat2Number,
        aboutStat2Label: form.aboutStat2Label,
        aboutStat2Sub: form.aboutStat2Sub,
        aboutStat3Number: form.aboutStat3Number,
        aboutStat3Label: form.aboutStat3Label,
        aboutStat3Sub: form.aboutStat3Sub,
        aboutValuesTitle: form.aboutValuesTitle,
        aboutValues: valuesPayload,
      }, 'staff');
      await refresh();
      setMessage({ type: 'success', text: 'About page updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImage = async () => {
    if (!imageFile) return;
    setUploadingImage(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('about', imageFile);
      const result = await api.postForm('/settings/about-image', fd, 'staff');
      setForm(f => ({ ...f, aboutImageUrl: result.aboutImageUrl }));
      setImageFile(null);
      await refresh();
      setMessage({ type: 'success', text: 'About photo updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading) return <p>Loading…</p>;

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>About page</h1>
      <p style={styles.subtitle}>Controls what customers see on the public "About us" page.</p>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>About photo</h3>
        {form.aboutImageUrl && <img src={form.aboutImageUrl} alt="Current about photo" style={styles.imgPreview} />}
        <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={styles.fileInput} />
        <button onClick={handleUploadImage} disabled={!imageFile || uploadingImage} style={{ ...styles.smallBtn, opacity: !imageFile || uploadingImage ? 0.5 : 1 }}>
          {uploadingImage ? 'Uploading…' : 'Upload photo'}
        </button>
      </div>

      <form onSubmit={handleSave} style={styles.card}>
        <h3 style={styles.cardTitle}>Our story</h3>
        <label style={styles.label}>Heading
          <input value={form.aboutTitle || ''} onChange={e => setForm(f => ({ ...f, aboutTitle: e.target.value }))} style={styles.input} placeholder="e.g. The story behind Nayra Nepal" />
        </label>
        <label style={styles.label}>Body text
          <textarea value={form.aboutBody || ''} onChange={e => setForm(f => ({ ...f, aboutBody: e.target.value }))} style={{ ...styles.input, height: 120, resize: 'vertical' }} />
        </label>

        <h3 style={{ ...styles.cardTitle, marginTop: 8 }}>Mission (optional highlight box)</h3>
        <label style={styles.label}>Mission heading
          <input value={form.aboutMissionTitle || ''} onChange={e => setForm(f => ({ ...f, aboutMissionTitle: e.target.value }))} style={styles.input} placeholder="e.g. Our mission" />
        </label>
        <label style={styles.label}>Mission text
          <textarea value={form.aboutMissionBody || ''} onChange={e => setForm(f => ({ ...f, aboutMissionBody: e.target.value }))} style={{ ...styles.input, height: 90, resize: 'vertical' }} />
        </label>

        <h3 style={{ ...styles.cardTitle, marginTop: 8 }}>Highlights</h3>
        <div style={styles.grid2}>
          <label style={styles.label}>Highlight 1 value
            <input value={form.aboutStat1Number || ''} onChange={e => setForm(f => ({ ...f, aboutStat1Number: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 1 title
            <input value={form.aboutStat1Label || ''} onChange={e => setForm(f => ({ ...f, aboutStat1Label: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 1 description
            <input value={form.aboutStat1Sub || ''} onChange={e => setForm(f => ({ ...f, aboutStat1Sub: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 2 value
            <input value={form.aboutStat2Number || ''} onChange={e => setForm(f => ({ ...f, aboutStat2Number: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 2 title
            <input value={form.aboutStat2Label || ''} onChange={e => setForm(f => ({ ...f, aboutStat2Label: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 2 description
            <input value={form.aboutStat2Sub || ''} onChange={e => setForm(f => ({ ...f, aboutStat2Sub: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 3 value
            <input value={form.aboutStat3Number || ''} onChange={e => setForm(f => ({ ...f, aboutStat3Number: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 3 title
            <input value={form.aboutStat3Label || ''} onChange={e => setForm(f => ({ ...f, aboutStat3Label: e.target.value }))} style={styles.input} />
          </label>
          <label style={styles.label}>Highlight 3 description
            <input value={form.aboutStat3Sub || ''} onChange={e => setForm(f => ({ ...f, aboutStat3Sub: e.target.value }))} style={styles.input} />
          </label>
        </div>

        <label style={styles.label}>Section title
          <input value={form.aboutValuesTitle || ''} onChange={e => setForm(f => ({ ...f, aboutValuesTitle: e.target.value }))} style={styles.input} />
        </label>
        <label style={styles.label}>Section items (JSON array)
          <textarea value={form.aboutValues || '[]'} onChange={e => setForm(f => ({ ...f, aboutValues: e.target.value }))} style={{ ...styles.input, height: 140, resize: 'vertical' }} placeholder='[ { "icon": "sparkles", "title": "Premium craftsmanship", "description": "..." } ]' />
        </label>

        <button type="submit" disabled={saving} style={{ ...styles.smallBtn, alignSelf: 'flex-start' }}>{saving ? 'Saving…' : 'Save changes'}</button>
      </form>

      {message && <p style={{ color: message.type === 'error' ? 'var(--danger)' : 'var(--accent-dark)', fontWeight: 600 }}>{message.text}</p>}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 20 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: -14 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 22, display: 'flex', flexDirection: 'column', gap: 14 },
  cardTitle: { fontSize: '1rem' },
  imgPreview: { maxWidth: 260, maxHeight: 160, objectFit: 'cover', border: '1px solid var(--border)', borderRadius: 8 },
  fileInput: { fontSize: '0.85rem' },
  smallBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 700, fontSize: '0.88rem' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem' },
  grid2: { display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' },
};
