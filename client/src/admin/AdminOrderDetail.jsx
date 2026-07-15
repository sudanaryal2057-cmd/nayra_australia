import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'submitted', 'verified', 'failed'];

function PaymentMethodBadge({ method }) {
  const isCod = method === 'cod';
  return (
    <span style={{ ...styles.methodBadge, ...(isCod ? styles.methodBadgeCod : styles.methodBadgeQr) }}>
      {isCod ? '💵 Cash on Delivery' : '📱 Pay via QR'}
    </span>
  );
}

export default function AdminOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    api.get(`/orders/admin/${id}`, 'staff').then(setOrder).catch(e => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const updateStatus = async (field, value) => {
    setUpdating(true);
    setError(null);
    try {
      const payload = field === 'orderStatus' ? { orderStatus: value } : { paymentStatus: value };
      const updated = await api.put(`/orders/admin/${id}/status`, payload, 'staff');
      setOrder(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/orders/admin/${id}`, 'staff');
      navigate('/admin/orders');
    } catch (e) {
      setError(e.message);
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  if (loading) return <p>Loading…</p>;
  if (error && !order) return <p style={{ color: 'var(--danger)' }}>{error}</p>;
  if (!order) return null;

  const isCod = order.paymentMethod === 'cod';

  return (
    <div style={styles.wrap}>
      <Link to="/admin/orders" style={styles.backLink}>← Back to orders</Link>

      <div style={styles.headerRow}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>{order.orderCode}</h1>
          <PaymentMethodBadge method={order.paymentMethod} />
        </div>
        <span style={styles.dateText}>Placed {new Date(order.createdAt).toLocaleString()}</span>
      </div>

      <div style={styles.grid}>
        <div style={styles.mainCol}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Customer</h3>
            <div style={styles.detailGrid}>
              <span style={styles.detailLabel}>Name</span><span>{order.customerName}</span>
              <span style={styles.detailLabel}>Phone</span><span>{order.customerPhone}</span>
              {order.customerEmail && <><span style={styles.detailLabel}>Email</span><span>{order.customerEmail}</span></>}
              <span style={styles.detailLabel}>Address</span><span>{order.customerAddress}</span>
              <span style={styles.detailLabel}>Delivery area</span><span>{order.deliveryZoneName || '—'}</span>
              {order.notes && <><span style={styles.detailLabel}>Notes</span><span>{order.notes}</span></>}
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Items</h3>
            {order.items.map((item, i) => (
              <div key={i} style={styles.itemRow}>
                <span>{item.productName} × {item.quantity}</span>
                <span className="price-mono">{formatNpr(item.lineTotalNpr)}</span>
              </div>
            ))}
            <div style={styles.divider} />
            <div style={styles.itemRow}><span>Subtotal</span><span className="price-mono">{formatNpr(order.subtotalNpr)}</span></div>
            {order.discountNpr > 0 && <div style={{ ...styles.itemRow, color: 'var(--danger)' }}><span>Discount</span><span className="price-mono">−{formatNpr(order.discountNpr)}</span></div>}
            <div style={styles.itemRow}><span>Delivery</span><span className="price-mono">{order.deliveryChargeNpr > 0 ? formatNpr(order.deliveryChargeNpr) : 'Free'}</span></div>
            <div style={{ ...styles.itemRow, fontWeight: 700, fontSize: '1.05rem' }}><span>Total</span><span className="price-mono">{formatNpr(order.totalNpr)}</span></div>
          </div>

          {isCod ? (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Payment</h3>
              <p style={styles.codNote}>💵 This is a Cash on Delivery order — no online payment or screenshot is expected. Collect {formatNpr(order.totalNpr)} in cash on delivery.</p>
            </div>
          ) : (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Payment screenshot</h3>
              {order.paymentScreenshotUrl ? (
                <img src={order.paymentScreenshotUrl} alt="Payment proof" style={styles.screenshot} />
              ) : (
                <p style={styles.noScreenshot}>Customer hasn't uploaded a payment screenshot yet.</p>
              )}
            </div>
          )}
        </div>

        <div style={styles.sideCol}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Order status</h3>
            <select value={order.orderStatus} onChange={e => updateStatus('orderStatus', e.target.value)} disabled={updating} style={styles.select}>
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Payment status</h3>
            <PaymentMethodBadge method={order.paymentMethod} />
            <select value={order.paymentStatus} onChange={e => updateStatus('paymentStatus', e.target.value)} disabled={updating} style={{ ...styles.select, marginTop: 10 }}>
              {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
            {!isCod && order.paymentScreenshotUrl && order.paymentStatus === 'submitted' && (
              <button onClick={() => updateStatus('paymentStatus', 'verified')} disabled={updating} style={styles.verifyBtn}>✓ Mark as verified</button>
            )}
            {isCod && order.paymentStatus !== 'verified' && (
              <button onClick={() => updateStatus('paymentStatus', 'verified')} disabled={updating} style={styles.verifyBtn}>✓ Mark cash collected</button>
            )}
          </div>

          <div style={styles.card}>
            <h3 style={{ ...styles.cardTitle, color: 'var(--danger)' }}>Danger zone</h3>
            {!confirmingDelete ? (
              <button onClick={() => setConfirmingDelete(true)} style={styles.deleteBtn}>Delete order</button>
            ) : (
              <div>
                <p style={styles.confirmDeleteText}>Delete order {order.orderCode}? This can't be undone.</p>
                <div style={styles.confirmDeleteRow}>
                  <button onClick={() => setConfirmingDelete(false)} disabled={deleting} style={styles.cancelBtn}>Cancel</button>
                  <button onClick={handleDelete} disabled={deleting} style={{ ...styles.deleteBtn, opacity: deleting ? 0.6 : 1 }}>
                    {deleting ? 'Deleting…' : 'Yes, delete'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {error && <p style={styles.errorText}>{error}</p>}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 1000 },
  backLink: { fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'inline-block', marginBottom: 16 },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 24 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  title: { fontSize: '1.4rem', fontFamily: 'var(--font-mono)' },
  dateText: { fontSize: '0.82rem', color: 'var(--text-secondary)' },
  methodBadge: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', fontWeight: 700, padding: '5px 12px', borderRadius: 16, whiteSpace: 'nowrap' },
  methodBadgeCod: { background: 'rgba(184,134,58,0.14)', color: 'var(--accent-dark)' },
  methodBadgeQr: { background: 'rgba(79,140,201,0.14)', color: '#2E6BAA' },
  grid: { display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20 },
  mainCol: { display: 'flex', flexDirection: 'column', gap: 16 },
  sideCol: { display: 'flex', flexDirection: 'column', gap: 16, alignSelf: 'flex-start' },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20 },
  cardTitle: { fontSize: '0.95rem', marginBottom: 14 },
  detailGrid: { display: 'grid', gridTemplateColumns: '110px 1fr', gap: '8px 12px', fontSize: '0.88rem' },
  detailLabel: { color: 'var(--text-secondary)', fontWeight: 500 },
  itemRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '5px 0' },
  divider: { borderTop: '1px solid var(--border)', margin: '10px 0' },
  screenshot: { maxWidth: '100%', borderRadius: 8, border: '1px solid var(--border)' },
  noScreenshot: { color: 'var(--text-secondary)', fontSize: '0.88rem' },
  codNote: { color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 },
  select: { width: '100%', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '9px 12px', fontSize: '0.9rem', background: 'var(--surface)' },
  verifyBtn: { width: '100%', marginTop: 12, background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700 },
  errorText: { color: 'var(--danger)', fontSize: '0.85rem' },
  deleteBtn: { width: '100%', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, cursor: 'pointer' },
  cancelBtn: { flex: 1, background: 'transparent', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 0', fontWeight: 600, color: 'var(--ink)', cursor: 'pointer' },
  confirmDeleteText: { fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 },
  confirmDeleteRow: { display: 'flex', gap: 8 },
};