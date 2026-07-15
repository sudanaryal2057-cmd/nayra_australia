import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

const SESSION_KEY = 'chasma_popup_dismissed';

export default function PopupOffer() {
  const [popup, setPopup] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    api.get('/popups').then(data => {
      if (!data) return;
      const dismissedId = sessionStorage.getItem(SESSION_KEY);
      if (String(dismissedId) === String(data.id)) return;
      setPopup(data);
      // Small delay so it doesn't jar the page load.
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }).catch(() => {});
  }, []);

  if (!popup) return null;

  const close = () => {
    setVisible(false);
    sessionStorage.setItem(SESSION_KEY, String(popup.id));
  };

  return (
    <div style={{ ...styles.overlay, opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }}>
      <div style={{ ...styles.card, transform: visible ? 'scale(1)' : 'scale(0.94)', opacity: visible ? 1 : 0 }}>
        <button onClick={close} style={styles.closeBtn} aria-label="Close">&times;</button>
        {popup.imageUrl && <img src={popup.imageUrl} alt={popup.title || 'Offer'} style={styles.image} />}
        <div style={styles.body}>
          {popup.title && <h3 style={styles.title}>{popup.title}</h3>}
          {popup.message && <p style={styles.message}>{popup.message}</p>}
          {popup.linkUrl ? (
            <Link to={popup.linkUrl} onClick={close} style={styles.cta}>Shop now</Link>
          ) : (
            <button onClick={close} style={styles.cta}>Got it</button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(43,33,22,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: 20,
    transition: 'opacity 0.25s ease',
  },
  card: {
    background: 'var(--surface)', borderRadius: 'var(--radius-lg)', overflow: 'hidden',
    maxWidth: 380, width: '100%', position: 'relative', boxShadow: 'var(--shadow-card-hover)',
    transition: 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.25s ease', border: '1px solid var(--border)',
  },
  closeBtn: {
    position: 'absolute', top: 10, right: 10, background: 'rgba(255,252,246,0.9)', border: 'none',
    borderRadius: '50%', width: 28, height: 28, fontSize: '1.2rem', color: 'var(--ink)', lineHeight: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, transition: 'transform 0.18s ease',
  },
  image: { width: '100%', height: 180, objectFit: 'cover', display: 'block' },
  body: { padding: '20px 22px 24px', textAlign: 'center' },
  title: { fontSize: '1.15rem', marginBottom: 8 },
  message: { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 18 },
  cta: {
    display: 'inline-block', background: 'var(--accent)', color: '#FFFCF6', border: 'none',
    borderRadius: 24, padding: '11px 28px', fontWeight: 700, fontSize: '0.88rem',
  },
};
