import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const ORDER_FILTERS = ['', 'placed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    const q = filter ? `?status=${filter}` : '';
    api.get(`/orders/admin/all${q}`, 'staff').then(setOrders).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <h1 style={styles.title}>Orders</h1>

      <div style={styles.filterRow}>
        {ORDER_FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={filter === f ? styles.filterChipActive : styles.filterChip}>
            {f === '' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <p>Loading…</p> : (
        <div style={styles.table}>
          <div style={styles.tableHeader}>
            <span>Order</span><span>Customer</span><span>Total</span><span>Status</span><span>Payment</span><span>Placed</span>
          </div>
          {orders.map(o => (
            <Link key={o.id} to={`/admin/orders/${o.id}`} style={styles.tableRow}>
              <span className="price-mono">{o.orderCode}</span>
              <span>{o.customerName} · {o.customerPhone}</span>
              <span className="price-mono">{formatNpr(o.totalNpr)}</span>
              <span style={styles.statusPill(o.orderStatus)}>{o.orderStatus}</span>
              <span style={styles.statusPill(o.paymentStatus)}>{o.paymentStatus}</span>
              <span style={styles.dateText}>{new Date(o.createdAt).toLocaleDateString()}</span>
            </Link>
          ))}
          {orders.length === 0 && <p style={styles.emptyText}>No orders match this filter.</p>}
        </div>
      )}
    </div>
  );
}

const styles = {
  title: { fontSize: '1.5rem', marginBottom: 20 },
  filterRow: { display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  filterChip: { background: 'var(--surface)', border: '1px solid var(--border-strong)', borderRadius: 20, padding: '6px 14px', fontSize: '0.82rem', fontWeight: 500 },
  filterChipActive: { background: 'var(--accent)', border: '1px solid var(--accent)', borderRadius: 20, padding: '6px 14px', fontSize: '0.82rem', fontWeight: 700, color: 'white' },
  table: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1.1fr 1.6fr 0.9fr 0.9fr 0.9fr 0.8fr', gap: 12, padding: '10px 18px', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' },
  tableRow: { display: 'grid', gridTemplateColumns: '1.1fr 1.6fr 0.9fr 0.9fr 0.9fr 0.8fr', alignItems: 'center', gap: 12, padding: '13px 18px', borderBottom: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--ink)' },
  statusPill: (status) => ({
    fontSize: '0.78rem', fontWeight: 700, textTransform: 'capitalize',
    color: status === 'delivered' || status === 'verified' ? 'var(--accent-dark)' : status === 'cancelled' || status === 'failed' ? 'var(--danger)' : '#B07A1E',
  }),
  dateText: { fontSize: '0.78rem', color: 'var(--text-secondary)' },
  emptyText: { padding: 18, color: 'var(--text-secondary)' },
};
