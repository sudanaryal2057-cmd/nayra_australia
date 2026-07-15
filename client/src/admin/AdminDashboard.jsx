import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/orders/admin/all', 'staff'),
      api.get('/products/admin/all', 'staff'),
    ]).then(([o, p]) => {
      setOrders(o);
      setProducts(p);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading dashboard…</p>;

  const pendingPayment = orders.filter(o => o.paymentStatus === 'submitted').length;
  const totalRevenue = orders.filter(o => o.paymentStatus === 'verified').reduce((s, o) => s + o.totalNpr, 0);
  const lowStock = products.filter(p => p.isActive && p.stock <= 3);
  const recentOrders = orders.slice(0, 6);

  return (
    <div>
      <h1 style={styles.title}>Dashboard</h1>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total orders</span>
          <span className="price-mono" style={styles.statValue}>{orders.length}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Awaiting verification</span>
          <span className="price-mono" style={{ ...styles.statValue, color: pendingPayment > 0 ? '#B07A1E' : 'var(--ink)' }}>{pendingPayment}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Verified revenue</span>
          <span className="price-mono" style={styles.statValue}>{formatNpr(totalRevenue)}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Active products</span>
          <span className="price-mono" style={styles.statValue}>{products.filter(p => p.isActive).length}</span>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div style={styles.alertBox}><strong>Low stock:</strong> {lowStock.map(p => p.name).join(', ')}</div>
      )}

      <div style={styles.sectionHeader}>
        <h2 style={styles.sectionTitle}>Recent orders</h2>
        <Link to="/admin/orders" style={styles.viewAllLink}>View all →</Link>
      </div>

      <div style={styles.table}>
        {recentOrders.map(o => (
          <Link key={o.id} to={`/admin/orders/${o.id}`} style={styles.tableRow}>
            <span className="price-mono">{o.orderCode}</span>
            <span>{o.customerName}</span>
            <span className="price-mono">{formatNpr(o.totalNpr)}</span>
            <span style={styles.statusPill(o.orderStatus)}>{o.orderStatus}</span>
            <span style={styles.statusPill(o.paymentStatus)}>{o.paymentStatus}</span>
          </Link>
        ))}
        {recentOrders.length === 0 && <p style={styles.emptyText}>No orders yet.</p>}
      </div>
    </div>
  );
}

const styles = {
  title: { fontSize: '1.5rem', marginBottom: 24 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 },
  statCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 18, display: 'flex', flexDirection: 'column', gap: 8 },
  statLabel: { fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 },
  statValue: { fontSize: '1.5rem' },
  alertBox: { background: '#FFF6E9', border: '1px solid #E8C780', borderRadius: 8, padding: '12px 16px', marginBottom: 28, fontSize: '0.88rem' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  sectionTitle: { fontSize: '1.1rem' },
  viewAllLink: { fontSize: '0.85rem', color: 'var(--accent-dark)', fontWeight: 700 },
  table: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  tableRow: { display: 'grid', gridTemplateColumns: '1.2fr 1.4fr 1fr 1fr 1fr', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--ink)' },
  statusPill: (status) => ({
    fontSize: '0.72rem', fontWeight: 700, textTransform: 'capitalize',
    color: status === 'delivered' || status === 'verified' ? 'var(--accent-dark)' : status === 'cancelled' || status === 'failed' ? 'var(--danger)' : '#B07A1E',
  }),
  emptyText: { padding: 18, color: 'var(--text-secondary)' },
};
