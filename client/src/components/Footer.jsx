import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import StoreLogo from './StoreLogo';
import { useReveal } from '../hooks/useReveal';

function SocialIcon({ name }) {
  switch (name) {
    case 'Facebook':
      return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 10-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0022 12z" /></svg>;
    case 'Instagram':
      return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>;
    case 'TikTok':
      return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M14 3c.3 2 1.7 3.6 4 3.9v2.6c-1.5 0-2.9-.5-4-1.3v6.2a5.5 5.5 0 11-5.5-5.5c.3 0 .6 0 .9.1v2.7a2.8 2.8 0 102.1 2.7V3z" /></svg>;
    case 'WhatsApp':
      return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 2a8 8 0 016.6 12.5l.3.5-.7 2.6-2.7-.7-.5.3A8 8 0 1112 4zm-3.4 4c-.2 0-.5.1-.6.4-.2.3-.8.9-.8 2s.9 2.4 1 2.5c.1.1 1.8 2.9 4.4 3.9 2.2.9 2.6.7 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3l-1.9-1c-.3-.1-.5-.1-.6.1l-.6.9c-.1.1-.3.2-.5.1-.7-.3-1.6-.8-2.3-1.6-.6-.6-1-1.3-1.2-1.8-.1-.2 0-.4.1-.5l.5-.6c.1-.2.2-.4.1-.6l-.9-2c-.1-.3-.3-.3-.5-.3H8.6z" /></svg>;
    case 'Viber':
      return <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12.1 2c-2.7 0-5.4.5-7.2 2.2C3.3 5.6 2.8 7.6 2.7 10c-.1 2 0 4.7.9 6.8.1.2.2.5.1.8L3 21.5c-.1.3.2.6.5.5l4-1.3c.2-.1.5 0 .7.1 1.1.4 2.4.6 3.9.6 2.7 0 5.4-.5 7.2-2.2 1.6-1.5 2.1-3.5 2.2-5.9.1-2.4-.2-5-1.7-6.9C18.5 4.1 15.7 2 12.1 2zm.1 1.7c2.9 0 5.2 1.7 6.1 2.8 1.2 1.5 1.5 3.7 1.4 5.7-.1 2-.5 3.6-1.7 4.7-1.4 1.3-3.6 1.7-5.8 1.7-1.2 0-2.3-.2-3.2-.5-.4-.1-.9-.2-1.3 0l-1.9.6.5-1.8c.1-.4 0-.8-.1-1.2-.8-1.8-.9-4.1-.8-5.8.1-2 .5-3.5 1.6-4.6 1.4-1.3 3.4-1.6 5.2-1.6zm-.3 2.4a.6.6 0 100 1.2c1.6.1 2.9 1.4 3 3a.6.6 0 101.2-.1c-.2-2.2-1.9-3.9-4.1-4a.6.6 0 00-.1-.1zm-2.6 1.6c-.2 0-.4.1-.6.3l-.7.9c-.2.3-.2.6 0 .9.5 1 1.2 1.9 2 2.7.8.8 1.7 1.5 2.7 2 .3.2.6.1.9 0l.9-.7c.3-.2.4-.6.2-.9l-.9-1.4c-.2-.3-.6-.4-.9-.2l-.6.3c-.6-.4-1.1-.9-1.5-1.5l.3-.6c.2-.3.1-.7-.2-.9L9.6 8c-.1-.2-.3-.3-.4-.3zm2.7.2a.5.5 0 100 1c.9.1 1.6.8 1.7 1.7a.5.5 0 101-.1c-.2-1.3-1.2-2.4-2.6-2.5a.5.5 0 00-.1-.1z" /></svg>;
    default:
      return null;
  }
}

export default function Footer() {
  const { settings } = useSettings();
  const [email, setEmail] = useState('');
  const [footerRef, footerVisible] = useReveal();
  const [status, setStatus] = useState(null); // null | 'saving' | 'done' | 'error'

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setStatus('saving');
    try {
      await api.post('/newsletter/subscribe', { email });
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  const socials = [
    { key: 'socialFacebook', label: 'Facebook' },
    { key: 'socialInstagram', label: 'Instagram' },
    { key: 'socialTiktok', label: 'TikTok' },
    { key: 'socialViber', label: 'Viber' },
  ].filter(s => settings[s.key]);

  return (
    <footer ref={footerRef} className={`reveal ${footerVisible ? 'reveal-visible' : ''}`} style={styles.footer}>
      <div style={styles.card}>
        <div style={styles.inner}>
          <div style={{ ...styles.col, ...styles.colBrand }}>
            <StoreLogo height={26} />
            <p style={styles.tagline}>{settings.storeTagline || 'Handpicked frames, priced in रू, delivered across Nepal.'}</p>

            {(socials.length > 0 || settings.socialWhatsapp) && (
              <div style={styles.socialRow}>
                {socials.map(s => (
                  <a key={s.key} href={settings[s.key]} target="_blank" rel="noopener noreferrer" style={styles.socialIconLink} aria-label={s.label}>
                    <SocialIcon name={s.label} />
                  </a>
                ))}
                {settings.socialWhatsapp && (
                  <a href={`https://wa.me/${settings.socialWhatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" style={styles.socialIconLink} aria-label="WhatsApp">
                    <SocialIcon name="WhatsApp" />
                  </a>
                )}
              </div>
            )}

            <span style={styles.statusPill}>
              <span style={styles.statusDot} />
              Shipping across Nepal
            </span>
          </div>

          <div style={styles.col}>
            <h4 style={styles.colTitle}>Shop</h4>
            <Link to="/" style={styles.link}>All frames</Link>
            <Link to="/about" style={styles.link}>About us</Link>
            <Link to="/track" style={styles.link}>Track order</Link>
            <Link to="/cart" style={styles.link}>Cart</Link>
          </div>

          <div style={styles.col}>
            <h4 style={styles.colTitle}>Contact</h4>
            {settings.storePhone && (
              <p style={styles.contactRow}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.contactIcon}><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .3 2 .7 2.9a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.2-1.2a2 2 0 012.1-.5c.9.4 1.9.6 2.9.7a2 2 0 011.8 2z" /></svg>
                {settings.storePhone}
              </p>
            )}
            {settings.storeAddress && (
              <p style={styles.contactRow}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.contactIcon}><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                {settings.storeAddress}
              </p>
            )}
            {settings.storeEmail && (
              <p style={styles.contactRow}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={styles.contactIcon}><path d="M4 4h16v16H4z" opacity="0"/><path d="M3 6h18v12H3z" /><path d="M3 7l9 6 9-6" /></svg>
                {settings.storeEmail}
              </p>
            )}
          </div>

          <div style={styles.col}>
            <h4 style={styles.colTitle}>Stay updated</h4>
            <p style={styles.contactText}>New arrivals and offers, straight to your inbox.</p>
            <form onSubmit={handleSubscribe} style={styles.newsletterForm}>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com"
                style={styles.newsletterInput}
              />
              <button type="submit" disabled={status === 'saving'} style={styles.newsletterBtn}>
                {status === 'saving' ? '…' : 'Join'}
              </button>
            </form>
            {status === 'done' && <p style={styles.successText}>Thanks — you're subscribed!</p>}
            {status === 'error' && <p style={styles.errorText}>Something went wrong. Try again.</p>}
          </div>
        </div>

        <div style={styles.bottomBar}>
          <span>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</span>
          <span style={styles.bottomBarMuted}>Crafted for clear vision and bold style</span>
        </div>
      </div>
    </footer>
  );
}

/*
  Palette pulled from the storefront itself (not new tokens):
  - cream base        #FFFCF6  (page/card background)
  - warm sand border   #ECE4D6  (hairlines, input borders)
  - ink                #241E18  (headings, primary text)
  - warm taupe         #8A7F71  (secondary/body text)
  - accent gold        var(--accent)  (links on hover, button, status dot)
*/
const styles = {
  footer: {
    position: 'relative',
    background: '#FFFCF6',
    marginTop: 40,
    borderTop: '1px solid #ECE4D6',
  },
  card: {
    maxWidth: 1280,
    margin: '0 auto',
  },
  inner: {
    padding: '56px 24px 40px',
    display: 'grid',
    gridTemplateColumns: 'minmax(220px, 1.3fr) repeat(3, 1fr)',
    gap: 40,
  },
  col: { display: 'flex', flexDirection: 'column', gap: 12 },
  colBrand: { gap: 16 },
  colTitle: {
    fontSize: '0.76rem', fontWeight: 700, color: '#241E18', textTransform: 'uppercase',
    letterSpacing: '0.08em', marginBottom: 4,
  },
  tagline: { fontSize: '0.88rem', color: '#8A7F71', lineHeight: 1.65, maxWidth: 260, margin: 0 },
  link: { fontSize: '0.9rem', color: '#5B5245', transition: 'color 0.15s ease' },
  contactText: { fontSize: '0.88rem', color: '#8A7F71', margin: 0, lineHeight: 1.6 },
  contactRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem', color: '#5B5245', margin: 0 },
  contactIcon: { color: 'var(--accent)', flexShrink: 0 },
  socialRow: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  socialIconLink: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 34, height: 34, borderRadius: '50%',
    color: '#5B5245', border: '1px solid #ECE4D6',
    background: '#FFFCF6', transition: 'border-color 0.15s ease, color 0.15s ease',
  },
  statusPill: {
    display: 'inline-flex', alignItems: 'center', gap: 8, width: 'fit-content',
    fontSize: '0.78rem', color: '#5B5245', border: '1px solid #ECE4D6',
    borderRadius: 999, padding: '6px 14px', marginTop: 4,
  },
  statusDot: {
    width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0,
  },
  newsletterForm: { display: 'flex', gap: 8, marginTop: 4 },
  newsletterInput: {
    flex: 1, border: '1px solid #ECE4D6', borderRadius: 24, padding: '10px 16px',
    fontSize: '0.84rem', background: '#FFFCF6', color: '#241E18',
  },
  newsletterBtn: {
    background: 'var(--accent)', color: '#FFFCF6', border: 'none', borderRadius: 24,
    padding: '10px 20px', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer',
  },
  successText: { fontSize: '0.78rem', color: 'var(--accent)', margin: 0 },
  errorText: { fontSize: '0.78rem', color: '#C24B3F', margin: 0 },
  bottomBar: {
    borderTop: '1px solid #ECE4D6', display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
    padding: '18px 24px', fontSize: '0.78rem', color: '#A69C8D',
  },
  bottomBarMuted: { color: '#C7BEB0' },
};