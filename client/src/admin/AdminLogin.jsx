import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStaffAuth } from '../context/StaffAuthContext';
import StoreLogo from '../components/StoreLogo';

export default function AdminLogin() {
  const { login } = useStaffAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrap}>
      <form onSubmit={handleSubmit} style={styles.box}>
        <div style={styles.logoRow}><StoreLogo height={38} /></div>
        <h1 style={styles.title}>Admin sign in</h1>
        <p style={styles.sub}>Manage products, orders, and store settings.</p>

        <label style={styles.label}>Email
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={styles.input} required autoFocus />
        </label>
        <label style={styles.label}>Password
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={styles.input} required />
        </label>

        {error && <p style={styles.errorText}>{error}</p>}

        <button type="submit" disabled={loading} style={{ ...styles.submitBtn, opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-dark)' },
  box: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: 36, width: 360, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  logoRow: { display: 'flex', justifyContent: 'center', marginBottom: 4 },
  title: { fontSize: '1.25rem', textAlign: 'center' },
  sub: { color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginTop: -8, marginBottom: 8 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.85rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 12px', fontSize: '0.95rem' },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem', margin: 0 },
  submitBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '12px 0', fontWeight: 700 },
};
