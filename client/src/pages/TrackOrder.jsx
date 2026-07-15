import { useState } from 'react';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const STATUS_STEPS = ['placed', 'processing', 'shipped', 'delivered'];
const STATUS_LABELS = { placed: 'Order placed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };

function paymentLabel(status) {
  const map = {
    pending: 'Waiting for payment',
    submitted: 'Screenshot received — verifying',
    verified: 'Verified',
    failed: 'Could not verify — please resubmit',
  };
  return map[status] || status;
}

function OrderRow({ order, onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState(null);
  const stepIndex = STATUS_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('screenshot', file);
      const updated = await api.postForm(`/orders/${order.orderCode}/payment-screenshot`, fd);
      onUploaded(updated);
    } catch (e) {
      setErr(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.orderCard}>
      <div style={styles.orderHeader}>
        <span className="price-mono" style={styles.orderCode}>{order.orderCode}</span>
        <span className="price-mono" style={styles.orderTotal}>{formatNpr(order.totalNpr)}</span>
      </div>

      {!isCancelled ? (
        <div style={styles.progressRow}>
          {STATUS_STEPS.map((step, i) => (
            <div key={step} style={styles.progressStep}>
              <div style={{ ...styles.progressDot, ...(i <= stepIndex ? styles.progressDotActive : {}) }} />
              <span style={{ ...styles.progressLabel, ...(i <= stepIndex ? styles.progressLabelActive : {}) }}>{STATUS_LABELS[step]}</span>
              {i < STATUS_STEPS.length - 1 && <div style={{ ...styles.progressLine, ...(i < stepIndex ? styles.progressLineActive : {}) }} />}
            </div>
          ))}
        </div>
      ) : (
        <p style={styles.cancelledNote}>This order was cancelled.</p>
      )}

      <div style={styles.detailGrid}>
        <span style={styles.detailLabel}>Items</span>
        <span>{order.items?.map(i => `${i.productName} ×${i.quantity}`).join(', ')}</span>
        <span style={styles.detailLabel}>Delivery</span>
        <span>{order.deliveryZoneName ? `${order.deliveryZoneName} — ${formatNpr(order.deliveryChargeNpr)}` : 'Free'}</span>
        <span style={styles.detailLabel}>Payment</span>
        <span style={styles.paymentStatus(order.paymentStatus)}>{paymentLabel(order.paymentStatus)}</span>
        <span style={styles.detailLabel}>Delivery to</span>
        <span>{order.customerAddress}</span>
      </div>

      {(order.paymentStatus === 'pending' || order.paymentStatus === 'failed') && (
        <div style={styles.uploadInline}>
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} style={styles.fileInput} />
          <button onClick={handleUpload} disabled={!file || uploading} style={{ ...styles.uploadBtnSmall, opacity: !file || uploading ? 0.5 : 1 }}>
            {uploading ? 'Uploading…' : 'Submit payment proof'}
          </button>
          {err && <p style={styles.errorText}>{err}</p>}
        </div>
      )}
    </div>
  );
}

export default function TrackOrder() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.get(`/orders/track/${encodeURIComponent(phone.trim())}`);
      setOrders(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderInList = (updated) => setOrders(prev => prev.map(o => o.orderCode === updated.orderCode ? updated : o));

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>Track your order</h1>
      <p style={styles.sub}>Enter the phone number you used at checkout.</p>

      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input type="text" placeholder="98XXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} style={styles.searchInput} />
        <button type="submit" disabled={loading} style={styles.searchBtn}>{loading ? 'Searching…' : 'Track'}</button>
      </form>

      {error && <p style={styles.errorText}>{error}</p>}
      {orders && orders.length === 0 && <p style={styles.emptyText}>No orders found for that phone number.</p>}
      {orders && orders.length > 0 && (
        <div style={styles.orderList}>
          {orders.map(o => <OrderRow key={o.orderCode} order={o} onUploaded={updateOrderInList} />)}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 700, margin: '0 auto', padding: '40px 24px 80px' },
  title: { fontSize: '1.5rem', fontWeight: 800, marginBottom: 6 },
  sub: { color: 'var(--text-secondary)', marginBottom: 24, fontSize: '0.92rem' },
  searchForm: { display: 'flex', gap: 10, marginBottom: 32 },
  searchInput: { flex: 1, border: '1px solid var(--border-strong)', borderRadius: 24, padding: '11px 18px', fontSize: '0.95rem' },
  searchBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 24, padding: '0 26px', fontWeight: 700 },
  errorText: { color: 'var(--danger)', fontSize: '0.88rem' },
  emptyText: { color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' },
  orderList: { display: 'flex', flexDirection: 'column', gap: 16 },
  orderCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20 },
  orderHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: 18 },
  orderCode: { fontSize: '1rem', fontWeight: 600 },
  orderTotal: { fontSize: '1rem' },
  progressRow: { display: 'flex', alignItems: 'flex-start', marginBottom: 20 },
  progressStep: { flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  progressDot: { width: 14, height: 14, borderRadius: '50%', background: 'var(--border-strong)', marginBottom: 6, zIndex: 1 },
  progressDotActive: { background: 'var(--accent)' },
  progressLabel: { fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center' },
  progressLabelActive: { color: 'var(--ink)', fontWeight: 600 },
  progressLine: { position: 'absolute', top: 6, left: '50%', width: '100%', height: 2, background: 'var(--border-strong)', zIndex: 0 },
  progressLineActive: { background: 'var(--accent)' },
  cancelledNote: { color: 'var(--danger)', fontWeight: 600, marginBottom: 16 },
  detailGrid: { display: 'grid', gridTemplateColumns: '110px 1fr', gap: '6px 12px', fontSize: '0.85rem' },
  detailLabel: { color: 'var(--text-secondary)', fontWeight: 500 },
  paymentStatus: (status) => ({ fontWeight: 600, color: status === 'verified' ? 'var(--accent-dark)' : status === 'failed' ? 'var(--danger)' : '#B07A1E' }),
  uploadInline: { marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' },
  fileInput: { display: 'block', marginBottom: 10, fontSize: '0.82rem' },
  uploadBtnSmall: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 700, fontSize: '0.85rem' },
};
