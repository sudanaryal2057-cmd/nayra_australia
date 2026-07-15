import { useState } from 'react';
import { useCustomerAuth } from '../context/CustomerAuthContext';

export default function CustomerAuthModal({ onClose }) {
  const { authenticate } = useCustomerAuth();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [needsName, setNeedsName] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authenticate(phone.trim(), name.trim());
      onClose();
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('name')) {
        setNeedsName(true);
        setError(null);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={styles.closeBtn} aria-label="Close">&times;</button>
        <h2 style={styles.title}>Welcome</h2>
        <p style={styles.sub}>Just your phone number — no password needed.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Phone number
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="98XXXXXXXX"
              style={styles.input}
              required
              autoFocus
            />
          </label>

          {needsName && (
            <label style={styles.label}>What's your name?
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Sujata Rai"
                style={styles.input}
                required
              />
            </label>
          )}

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" disabled={loading} style={{ ...styles.submitBtn, opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Please wait…' : needsName ? 'Create account' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(43,33,22,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
  },
  modal: {
    background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '32px 28px',
    maxWidth: 380, width: '100%', position: 'relative', boxShadow: 'var(--shadow-card-hover)',
    border: '1px solid var(--border)',
  },
  closeBtn: {
    position: 'absolute', top: 14, right: 14, background: 'transparent', border: 'none',
    fontSize: '1.4rem', color: 'var(--text-secondary)', lineHeight: 1, padding: 4,
  },
  title: { fontSize: '1.3rem', marginBottom: 4 },
  sub: { fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 20 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 12px', fontSize: '0.95rem' },
  error: { color: 'var(--danger)', fontSize: '0.85rem', margin: 0 },
  submitBtn: {
    background: 'var(--accent)', color: '#FFFCF6', border: 'none', borderRadius: 8,
    padding: '12px 0', fontWeight: 700, fontSize: '0.92rem', marginTop: 4,
  },
};
