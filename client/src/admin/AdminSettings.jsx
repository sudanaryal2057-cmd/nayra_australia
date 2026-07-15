import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminSettings() {
  const { refresh } = useSettings();
  const [settings, setSettings] = useState({
    storeName: '', storePhone: '', storeAddress: '', paymentInstructions: '', orderCodePrefix: '',
    qrImageUrl: null, logoImageUrl: null, heroImageUrl: null,
    socialFacebook: '', socialInstagram: '', socialTiktok: '', socialViber: '', socialWhatsapp: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSocial, setSavingSocial] = useState(false);
  const [qrFile, setQrFile] = useState(null);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [heroFile, setHeroFile] = useState(null);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [heroImageFiles, setHeroImageFiles] = useState([]);
  const [uploadingHeroImages, setUploadingHeroImages] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api.get('/settings')
      .then(data => {
        // trustItems (and a few other fields) may still arrive as a raw JSON
        // string depending on backend version — normalize to an array here
        // so .map() never blows up.
        let trustItems = data.trustItems;
        if (typeof trustItems === 'string') {
          try {
            trustItems = JSON.parse(trustItems);
          } catch {
            trustItems = [];
          }
        }
        if (!Array.isArray(trustItems)) trustItems = [];
        setSettings({ ...data, trustItems });
      })
      .finally(() => setLoading(false));
  }, []);

  // keep defaults for hero review fields if missing
  useEffect(() => {
    setSettings(s => ({
      heroRatingValue: s.heroRatingValue ?? 4.9,
      heroReviewCount: s.heroReviewCount ?? 1200,
      heroReviewAvatars: Array.isArray(s.heroReviewAvatars) ? s.heroReviewAvatars : [],
      heroReviewAvatarsMoreCount: s.heroReviewAvatarsMoreCount ?? null,
      ...s,
    }));
  }, [loading]);

  const handleSaveText = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.put('/settings', {
        storeName: settings.storeName,
        storePhone: settings.storePhone,
        storeAddress: settings.storeAddress,
        paymentInstructions: settings.paymentInstructions,
        orderCodePrefix: settings.orderCodePrefix,
      }, 'staff');
      await refresh();
      setMessage({ type: 'success', text: 'Store info saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadLogo = async () => {
    if (!logoFile) return;
    setUploadingLogo(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('logo', logoFile);
      const result = await api.postForm('/settings/logo-image', fd, 'staff');
      setSettings(s => ({ ...s, logoImageUrl: result.logoImageUrl }));
      setLogoFile(null);
      await refresh();
      setMessage({ type: 'success', text: 'Logo updated — it now shows across the whole site.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleUploadQr = async () => {
    if (!qrFile) return;
    setUploadingQr(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('qr', qrFile);
      const result = await api.postForm('/settings/qr-image', fd, 'staff');
      setSettings(s => ({ ...s, qrImageUrl: result.qrImageUrl }));
      setQrFile(null);
      await refresh();
      setMessage({ type: 'success', text: 'Payment QR code updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingQr(false);
    }
  };

  const handleUploadHero = async () => {
    if (!heroFile) return;
    setUploadingHero(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('hero', heroFile);
      const result = await api.postForm('/settings/hero-image', fd, 'staff');
      setSettings(s => ({ ...s, heroImageUrl: result.heroImageUrl }));
      setHeroFile(null);
      await refresh();
      setMessage({ type: 'success', text: 'Homepage photo updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingHero(false);
    }
  };

  const handleUploadHeroImages = async () => {
    if (!heroImageFiles.length) return;
    setUploadingHeroImages(true);
    setMessage(null);
    try {
      const fd = new FormData();
      heroImageFiles.forEach(f => fd.append('images', f));
      const result = await api.postForm('/settings/hero-images', fd, 'staff');
      setSettings(s => ({ ...s, heroImages: result.heroImages }));
      setHeroImageFiles([]);
      await refresh();
      setMessage({ type: 'success', text: 'Background photos updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingHeroImages(false);
    }
  };

  const handleRemoveHeroImage = async (url) => {
    setMessage(null);
    try {
      const result = await api.post('/settings/hero-images/remove', { url }, 'staff');
      setSettings(s => ({ ...s, heroImages: result.heroImages }));
      await refresh();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('avatar', avatarFile);
      const result = await api.postForm('/settings/avatar-image', fd, 'staff');
      // append to list (limit to 5)
      setSettings(s => {
        const list = Array.isArray(s.heroReviewAvatars) ? [...s.heroReviewAvatars] : [];
        if (list.length < 8) list.push(result.url);
        return { ...s, heroReviewAvatars: list };
      });
      setAvatarFile(null);
      await refresh();
      setMessage({ type: 'success', text: 'Avatar uploaded and added to the list.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = (index) => {
    setSettings(s => ({ ...s, heroReviewAvatars: (s.heroReviewAvatars || []).filter((_, i) => i !== index) }));
  };

  const handleSaveHeroReviews = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      await api.put('/settings', {
        heroRatingValue: settings.heroRatingValue,
        heroReviewCount: settings.heroReviewCount,
        heroReviewAvatars: settings.heroReviewAvatars,
        heroReviewAvatarsMoreCount: settings.heroReviewAvatarsMoreCount,
      }, 'staff');
      await refresh();
      setMessage({ type: 'success', text: 'Hero rating & reviews saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleSaveSocial = async (e) => {
    e.preventDefault();
    setSavingSocial(true);
    setMessage(null);
    try {
      await api.put('/settings', {
        socialFacebook: settings.socialFacebook,
        socialInstagram: settings.socialInstagram,
        socialTiktok: settings.socialTiktok,
        socialViber: settings.socialViber,
        socialWhatsapp: settings.socialWhatsapp,
      }, 'staff');
      await refresh();
      setMessage({ type: 'success', text: 'Social links saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSavingSocial(false);
    }
  };

  if (loading) return <p>Loading…</p>;

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>Settings</h1>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Store logo</h3>
        <p style={styles.cardSub}>Shown in the navbar, browser tab, and admin sidebar. Upload once — it updates everywhere instantly.</p>
        {settings.logoImageUrl && <img src={settings.logoImageUrl} alt="Current logo" style={styles.logoPreview} />}
        <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} style={styles.fileInput} />
        <button onClick={handleUploadLogo} disabled={!logoFile || uploadingLogo} style={{ ...styles.smallBtn, opacity: !logoFile || uploadingLogo ? 0.5 : 1 }}>
          {uploadingLogo ? 'Uploading…' : 'Upload new logo'}
        </button>
      </div>

      <form onSubmit={handleSaveText} style={styles.card}>
        <h3 style={styles.cardTitle}>Store information</h3>
        <label style={styles.label}>Store name
          <input value={settings.storeName || ''} onChange={e => setSettings(s => ({ ...s, storeName: e.target.value }))} style={styles.input} placeholder="e.g. Nayra Nepal" />
        </label>
        <label style={styles.label}>Phone
          <input value={settings.storePhone || ''} onChange={e => setSettings(s => ({ ...s, storePhone: e.target.value }))} style={styles.input} />
        </label>
        <label style={styles.label}>Address
          <input value={settings.storeAddress || ''} onChange={e => setSettings(s => ({ ...s, storeAddress: e.target.value }))} style={styles.input} />
        </label>
        <label style={styles.label}>Order code prefix
          <input
            value={settings.orderCodePrefix || ''}
            onChange={e => setSettings(s => ({ ...s, orderCodePrefix: e.target.value.toUpperCase().slice(0, 5) }))}
            style={styles.input}
            placeholder="e.g. NN"
            maxLength={5}
          />
        </label>
        <p style={styles.hint}>Order codes look like <span className="price-mono">{(settings.orderCodePrefix || 'ORD')}-260624-AB12C</span>. Only affects new orders.</p>
        <label style={styles.label}>Payment instructions (shown to customers at checkout)
          <textarea value={settings.paymentInstructions || ''} onChange={e => setSettings(s => ({ ...s, paymentInstructions: e.target.value }))} style={{ ...styles.input, height: 80, resize: 'vertical' }} />
        </label>
        <button type="submit" disabled={saving} style={{ ...styles.smallBtn, alignSelf: 'flex-start' }}>{saving ? 'Saving…' : 'Save changes'}</button>
      </form>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Payment QR code</h3>
        <p style={styles.cardSub}>Customers see this QR code at checkout to pay (eSewa, Khalti, or mobile banking).</p>
        {settings.qrImageUrl && <img src={settings.qrImageUrl} alt="Current QR code" style={styles.qrPreview} />}
        <input type="file" accept="image/*" onChange={e => setQrFile(e.target.files[0])} style={styles.fileInput} />
        <button onClick={handleUploadQr} disabled={!qrFile || uploadingQr} style={{ ...styles.smallBtn, opacity: !qrFile || uploadingQr ? 0.5 : 1 }}>
          {uploadingQr ? 'Uploading…' : 'Upload new QR code'}
        </button>
      </div>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Homepage photo (single, legacy)</h3>
        <p style={styles.cardSub}>Older single-photo option. If you use "Background photos" below, that takes priority.</p>
        {settings.heroImageUrl && <img src={settings.heroImageUrl} alt="Current homepage photo" style={styles.heroPreview} />}
        <input type="file" accept="image/*" onChange={e => setHeroFile(e.target.files[0])} style={styles.fileInput} />
        <button onClick={handleUploadHero} disabled={!heroFile || uploadingHero} style={{ ...styles.smallBtn, opacity: !heroFile || uploadingHero ? 0.5 : 1 }}>
          {uploadingHero ? 'Uploading…' : 'Upload homepage photo'}
        </button>
      </div>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Background photos (rotating)</h3>
        <p style={styles.cardSub}>Shows behind the hero, trust strip, and toolbar on the whole homepage. Upload several — they'll rotate automatically every few seconds.</p>
        {(settings.heroImages || []).length > 0 && (
          <div style={styles.heroImageGrid}>
            {settings.heroImages.map((url) => (
              <div key={url} style={styles.heroImageThumbWrap}>
                <img src={url} alt="Background" style={styles.heroImageThumb} />
                <button type="button" onClick={() => handleRemoveHeroImage(url)} style={styles.heroImageRemoveBtn}>×</button>
              </div>
            ))}
          </div>
        )}
        <input type="file" accept="image/*" multiple onChange={e => setHeroImageFiles(Array.from(e.target.files))} style={styles.fileInput} />
        <button onClick={handleUploadHeroImages} disabled={!heroImageFiles.length || uploadingHeroImages} style={{ ...styles.smallBtn, opacity: !heroImageFiles.length || uploadingHeroImages ? 0.5 : 1 }}>
          {uploadingHeroImages ? 'Uploading…' : `Upload ${heroImageFiles.length || ''} photo${heroImageFiles.length === 1 ? '' : 's'}`}
        </button>
      </div>

      <form onSubmit={handleSaveHeroReviews} style={styles.card}>
        <h3 style={styles.cardTitle}>Hero rating & reviews</h3>
        <p style={styles.cardSub}>Controls the small rating card shown on the homepage hero (rating, review count, and avatars).</p>
        <label style={styles.label}>Rating value
          <input type="number" step="0.1" min="0" max="5" value={settings.heroRatingValue || ''} onChange={e => setSettings(s => ({ ...s, heroRatingValue: Number(e.target.value) }))} style={styles.input} />
        </label>
        <label style={styles.label}>Review count
          <input type="number" min="0" value={settings.heroReviewCount || ''} onChange={e => setSettings(s => ({ ...s, heroReviewCount: Number(e.target.value) }))} style={styles.input} />
        </label>

        <div>
          <p style={{ margin: '6px 0 8px', fontWeight: 700 }}>Avatars (thumbnails)</p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {(settings.heroReviewAvatars || []).map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <img src={a} alt={`avatar-${i}`} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid white', boxShadow: 'var(--shadow-card)' }} />
                <button type="button" onClick={() => handleRemoveAvatar(i)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)' }}>Remove</button>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="file" accept="image/*" onChange={e => setAvatarFile(e.target.files[0])} style={styles.fileInput} />
            <button type="button" onClick={handleUploadAvatar} disabled={!avatarFile || uploadingAvatar} style={{ ...styles.smallBtn, opacity: !avatarFile || uploadingAvatar ? 0.5 : 1 }}>{uploadingAvatar ? 'Uploading…' : 'Upload avatar'}</button>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', marginTop: 8 }}>Max 8 avatars recommended. Avatars are shown as overlapping circles on the hero.</p>
        </div>

        <label style={styles.label}>Extra count indicator (optional)
          <input value={settings.heroReviewAvatarsMoreCount ?? ''} onChange={e => setSettings(s => ({ ...s, heroReviewAvatarsMoreCount: e.target.value === '' ? null : Number(e.target.value) }))} style={styles.input} placeholder="e.g. 50  (shows as +50)" />
        </label>

        <button type="submit" style={{ ...styles.smallBtn, alignSelf: 'flex-start' }}>Save hero rating</button>
      </form>

      <form onSubmit={handleSaveSocial} style={styles.card}>
        <h3 style={styles.cardTitle}>Social links (shown in footer)</h3>
        <label style={styles.label}>Facebook URL
          <input value={settings.socialFacebook || ''} onChange={e => setSettings(s => ({ ...s, socialFacebook: e.target.value }))} style={styles.input} placeholder="https://facebook.com/..." />
        </label>
        <label style={styles.label}>Instagram URL
          <input value={settings.socialInstagram || ''} onChange={e => setSettings(s => ({ ...s, socialInstagram: e.target.value }))} style={styles.input} placeholder="https://instagram.com/..." />
        </label>
        <label style={styles.label}>TikTok URL
          <input value={settings.socialTiktok || ''} onChange={e => setSettings(s => ({ ...s, socialTiktok: e.target.value }))} style={styles.input} placeholder="https://tiktok.com/@..." />
        </label>
        <label style={styles.label}>Viber URL
          <input value={settings.socialViber || ''} onChange={e => setSettings(s => ({ ...s, socialViber: e.target.value }))} style={styles.input} placeholder="https://invite.viber.com/... or viber://chat?..." />
        </label>
        <label style={styles.label}>WhatsApp number
          <input value={settings.socialWhatsapp || ''} onChange={e => setSettings(s => ({ ...s, socialWhatsapp: e.target.value }))} style={styles.input} placeholder="+977 98XXXXXXXX" />
        </label>
        <button type="submit" disabled={savingSocial} style={{ ...styles.smallBtn, alignSelf: 'flex-start' }}>{savingSocial ? 'Saving…' : 'Save social links'}</button>
      </form>

      <form onSubmit={async (e)=>{ e.preventDefault(); setMessage(null); try{ await api.put('/settings', {
        promoBadgeVisible: settings.promoBadgeVisible,
        promoBadgeText: settings.promoBadgeText,
        promoBadgeSub: settings.promoBadgeSub,
        trustItems: settings.trustItems,
        heroSubtitle: settings.heroSubtitle,
        heroFeature1Title: settings.heroFeature1Title,
        heroFeature1Subtitle: settings.heroFeature1Subtitle,
        heroFeature2Title: settings.heroFeature2Title,
        heroFeature2Subtitle: settings.heroFeature2Subtitle,
      }, 'staff'); await refresh(); setMessage({type:'success', text:'Hero promo and trust items saved.'}); }catch(err){ setMessage({type:'error', text:err.message}); } }} style={styles.card}>
        <h3 style={styles.cardTitle}>Hero promo & trust items</h3>
        <label style={styles.label}><input type="checkbox" checked={settings.promoBadgeVisible} onChange={e=>setSettings(s=>({...s, promoBadgeVisible:e.target.checked}))} /> Show promo badge on hero</label>
        <label style={styles.label}>Homepage hero subtitle
          <input value={settings.heroSubtitle || ''} onChange={e=>setSettings(s=>({...s, heroSubtitle:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Feature card 1 title
          <input value={settings.heroFeature1Title || ''} onChange={e=>setSettings(s=>({...s, heroFeature1Title:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Feature card 1 subtitle
          <input value={settings.heroFeature1Subtitle || ''} onChange={e=>setSettings(s=>({...s, heroFeature1Subtitle:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Feature card 2 title
          <input value={settings.heroFeature2Title || ''} onChange={e=>setSettings(s=>({...s, heroFeature2Title:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Feature card 2 subtitle
          <input value={settings.heroFeature2Subtitle || ''} onChange={e=>setSettings(s=>({...s, heroFeature2Subtitle:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Promo badge text
          <input value={settings.promoBadgeText || ''} onChange={e=>setSettings(s=>({...s, promoBadgeText:e.target.value}))} style={styles.input} />
        </label>
        <label style={styles.label}>Promo badge subtext
          <input value={settings.promoBadgeSub || ''} onChange={e=>setSettings(s=>({...s, promoBadgeSub:e.target.value}))} style={styles.input} />
        </label>
        <div>
          <p style={{margin: '6px 0 8px', fontWeight:700}}>Trust strip items</p>
          {(settings.trustItems || []).map((t,i)=> (
            <div key={i} style={{display:'flex', gap:8, alignItems:'center', marginBottom:8}}>
              <input value={t.icon || ''} onChange={e=>{ const copy = [...(settings.trustItems||[])]; copy[i]={...copy[i], icon:e.target.value}; setSettings(s=>({...s, trustItems:copy})); }} style={{...styles.input, width:120}} />
              <input value={t.title || ''} onChange={e=>{ const copy = [...(settings.trustItems||[])]; copy[i]={...copy[i], title:e.target.value}; setSettings(s=>({...s, trustItems:copy})); }} style={{...styles.input, width:220}} />
              <input value={t.subtitle || ''} onChange={e=>{ const copy = [...(settings.trustItems||[])]; copy[i]={...copy[i], subtitle:e.target.value}; setSettings(s=>({...s, trustItems:copy})); }} style={{...styles.input, width:220}} />
              <button type="button" onClick={()=> setSettings(s=>({...s, trustItems:(s.trustItems||[]).filter((_,idx)=>idx!==i)}))} style={{background:'transparent', border:'none', color:'var(--danger)'}}>Remove</button>
            </div>
          ))}
          <button type="button" onClick={()=> setSettings(s=>({...s, trustItems:[...(s.trustItems||[]), {icon:'star', title:'New item', subtitle:''}]}))} style={{...styles.smallBtn, marginTop:6}}>Add trust item</button>
        </div>

        <button type="submit" style={{ ...styles.smallBtn, alignSelf: 'flex-start' }}>Save promo & trust</button>
      </form>

      {message && <p style={{ color: message.type === 'error' ? 'var(--danger)' : 'var(--accent-dark)', fontWeight: 600 }}>{message.text}</p>}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 20 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 22, display: 'flex', flexDirection: 'column', gap: 14 },
  cardTitle: { fontSize: '1rem' },
  cardSub: { fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: -8 },
  logoPreview: { maxHeight: 60, maxWidth: 220, objectFit: 'contain', border: '1px solid var(--border)', borderRadius: 8, padding: 10, background: 'var(--surface-alt)' },
  qrPreview: { width: 180, height: 180, objectFit: 'contain', border: '1px solid var(--border)', borderRadius: 8, padding: 8 },
  heroPreview: { maxWidth: 260, maxHeight: 200, objectFit: 'cover', border: '1px solid var(--border)', borderRadius: 8 },
  heroImageGrid: { display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 4 },
  heroImageThumbWrap: { position: 'relative', width: 110, height: 84 },
  heroImageThumb: { width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' },
  heroImageRemoveBtn: {
    position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%',
    background: 'var(--danger, #dc2626)', color: 'white', border: '2px solid white',
    fontSize: '0.9rem', lineHeight: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  fileInput: { fontSize: '0.85rem' },
  smallBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 700, fontSize: '0.88rem' },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem' },
  hint: { fontSize: '0.78rem', color: 'var(--text-tertiary)', margin: '-6px 0 0' },
};