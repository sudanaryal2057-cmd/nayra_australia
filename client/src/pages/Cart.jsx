import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal, total, discount } = useCart();
  const navigate = useNavigate();
  const [animatedTotals, setAnimatedTotals] = useState({ subtotal, total });

  useEffect(() => {
    setAnimatedTotals({ subtotal, total });
  }, [subtotal, total]);

  const displaySubtotal = useMemo(() => animatedTotals.subtotal, [animatedTotals.subtotal]);
  const displayTotal = useMemo(() => animatedTotals.total, [animatedTotals.total]);

  if (items.length === 0) {
    return (
      <div style={styles.emptyWrap}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--border-strong)" strokeWidth="1.5">
          <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <h2 style={styles.emptyTitle}>Your cart is empty</h2>
        <p style={styles.emptySub}>Find a frame you like and add it here.</p>
        <Link to="/" style={styles.shopBtn}>Browse the shop</Link>
      </div>
    );
  }

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>Your cart</h1>

      <div style={styles.list}>
        {items.map(item => (
          <div key={item.productId} style={styles.row} className="cart-row">
            <div style={styles.rowImage}>
              {item.imageUrl ? <img src={item.imageUrl} alt={item.name} style={styles.img} /> : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--border-strong)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
              )}
            </div>
            <div style={styles.rowInfo}>
              <span style={styles.rowName}>{item.name}</span>
              <span className="price-mono" style={styles.rowPrice}>{formatNpr(item.unitPriceNpr)} each</span>
            </div>
            <div style={styles.qtyControl}>
              <button onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))} style={styles.qtyBtn} className="hover-lift">−</button>
              <span style={styles.qtyValue}>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.productId, Math.min(item.maxStock || 99, item.quantity + 1))} style={styles.qtyBtn} className="hover-lift">+</button>
            </div>
            <span className="price-mono" style={styles.lineTotal}>{formatNpr(item.unitPriceNpr * item.quantity)}</span>
            <button onClick={() => removeItem(item.productId)} style={styles.removeBtn} className="hover-lift" aria-label="Remove item">✕</button>
          </div>
        ))}
      </div>

      <div style={styles.summary}>
        <div style={styles.summaryRow}><span>Subtotal</span><span className="price-mono" style={styles.totalNumber}>{formatNpr(displaySubtotal)}</span></div>
        {discount > 0 && (
          <div style={{ ...styles.summaryRow, color: 'var(--danger)' }}><span>Discount</span><span className="price-mono">−{formatNpr(discount)}</span></div>
        )}
        <p style={styles.deliveryNote}>Delivery charge is calculated at checkout based on your area.</p>
        <button onClick={() => navigate('/checkout')} style={styles.checkoutBtn} className="hover-lift">Proceed to checkout</button>
      </div>
    </div>
  );
}

const styles = {
  totalNumber: { transition: 'transform 0.2s ease' },
  wrap: { maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px' },
  title: { fontSize: '1.5rem', fontWeight: 800, marginBottom: 24 },
  list: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 },
  row: { display: 'grid', gridTemplateColumns: '56px 1fr auto auto 32px', alignItems: 'center', gap: 14, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' },
  rowImage: { width: 56, height: 56, borderRadius: 8, background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  rowInfo: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  rowName: { fontWeight: 600, fontSize: '0.95rem' },
  rowPrice: { fontSize: '0.8rem', color: 'var(--text-secondary)' },
  qtyControl: { display: 'flex', alignItems: 'center', border: '1px solid var(--border-strong)', borderRadius: 6, overflow: 'hidden' },
  qtyBtn: { background: 'var(--surface-alt)', border: 'none', width: 28, height: 30, fontWeight: 600 },
  qtyValue: { width: 28, textAlign: 'center', fontSize: '0.85rem', fontFamily: 'var(--font-mono)' },
  lineTotal: { fontSize: '0.95rem', minWidth: 80, textAlign: 'right' },
  removeBtn: { background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem' },
  summary: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.95rem' },
  deliveryNote: { fontSize: '0.78rem', color: 'var(--text-tertiary)', margin: '8px 0 0' },
  checkoutBtn: { width: '100%', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 26, padding: '14px 0', fontWeight: 700, fontSize: '1rem', marginTop: 16 },
  emptyWrap: { textAlign: 'center', padding: '100px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: '1.3rem', marginTop: 8 },
  emptySub: { color: 'var(--text-secondary)', marginBottom: 16 },
  shopBtn: { background: 'var(--accent)', color: 'white', padding: '10px 24px', borderRadius: 24, fontWeight: 700 },
};

const cartCss = `
.cart-row { animation: fadeUp 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(8px);} to { opacity: 1; transform: translateY(0);} }
`;
