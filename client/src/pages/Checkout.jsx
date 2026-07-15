import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const PAYMENT_METHODS = [
  { id: 'qr', label: 'Pay via QR', hint: 'Scan and pay online, upload your screenshot' },
  { id: 'cod', label: 'Cash on Delivery', hint: 'Pay in cash when your order arrives' },
];

export default function Checkout() {
  const { items, subtotal, discount, clearCart } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({ customerName: '', customerPhone: '', customerEmail: '', customerAddress: '' });
  const [zones, setZones] = useState([]);
  const [zoneId, setZoneId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('qr');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState(null);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadDone, setUploadDone] = useState(false);

  useEffect(() => {
    api.get('/delivery-zones').then(z => {
      setZones(z);
      if (z.length > 0) setZoneId(String(z[0].id));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length === 0 && !order) navigate('/cart');
  }, [items, order, navigate]);

  const selectedZone = zones.find(z => String(z.id) === String(zoneId));
  const deliveryCharge = selectedZone ? selectedZone.chargeNpr : 0;
  const total = subtotal - discount + deliveryCharge;
  const isCod = (order ? order.paymentMethod : paymentMethod) === 'cod';

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.customerAddress.trim()) {
      setError('Please fill in your name, phone number, and address.');
      return;
    }
    if (zones.length > 0 && !zoneId) {
      setError('Please select your delivery area.');
      return;
    }
    setPlacing(true);
    try {
      const payload = {
        ...form,
        deliveryZoneId: zoneId || null,
        paymentMethod,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
      };
      const result = await api.post('/orders', payload);
      setOrder(result);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  const handleUploadScreenshot = async () => {
    if (!screenshotFile || !order) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append('screenshot', screenshotFile);
      await api.postForm(`/orders/${order.orderCode}/payment-screenshot`, fd);
      setUploadDone(true);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (order) {
    return (
      <div style={styles.wrap}>
        <div style={styles.confirmBox}>
          <div style={styles.successIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M5 13l4 4L19 7" /></svg>
          </div>
          <h1 style={styles.confirmTitle}>Order placed!</h1>
          <p style={styles.orderCode}>Order code: <strong className="price-mono">{order.orderCode}</strong></p>
          <p style={styles.confirmSub}>Save this code — you'll need it to track your order.</p>

          {isCod ? (
            <div style={styles.codBox}>
              <h3 style={styles.payTitle}>Cash on Delivery</h3>
              <p style={styles.codText}>
                Please keep <strong className="price-mono">{formatNpr(order.totalNpr)}</strong> ready in cash — you'll pay our delivery person when your order arrives.
              </p>
              <button onClick={() => navigate('/')} style={styles.continueBtn}>Continue shopping</button>
            </div>
          ) : (
            <>
              <div style={styles.payBox}>
                <h3 style={styles.payTitle}>Pay {formatNpr(order.totalNpr)} via QR</h3>
                {settings.qrImageUrl ? (
                  <img src={settings.qrImageUrl} alt="Payment QR code" style={styles.qrImage} />
                ) : (
                  <p style={styles.noQr}>QR code not set up yet — please contact the store to complete payment.</p>
                )}
                {settings.paymentInstructions && <p style={styles.payInstructions}>{settings.paymentInstructions}</p>}
              </div>

              {!uploadDone ? (
                <div style={styles.uploadBox}>
                  <label style={styles.uploadLabel}>Upload your payment screenshot</label>
                  <input type="file" accept="image/*" onChange={e => setScreenshotFile(e.target.files[0])} style={styles.fileInput} />
                  {uploadError && <p style={styles.errorText}>{uploadError}</p>}
                  <button onClick={handleUploadScreenshot} disabled={!screenshotFile || uploading} style={{ ...styles.uploadBtn, opacity: !screenshotFile || uploading ? 0.5 : 1 }}>
                    {uploading ? 'Uploading…' : 'Submit payment proof'}
                  </button>
                  <p style={styles.skipNote}>
                    Can't upload right now? You can also do this later from the{' '}
                    <span style={styles.linkText} onClick={() => navigate('/track')}>Track Order</span> page.
                  </p>
                </div>
              ) : (
                <div style={styles.doneBox}>
                  <p style={styles.doneText}>✓ Payment screenshot received. We'll confirm it shortly.</p>
                  <button onClick={() => navigate('/')} style={styles.continueBtn}>Continue shopping</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrap}>
      <h1 style={styles.title}>Checkout</h1>

      <div style={styles.layout}>
        <form onSubmit={handlePlaceOrder} style={styles.form}>
          <label style={styles.label}>Full name
            <input name="customerName" value={form.customerName} onChange={handleChange} style={styles.input} required />
          </label>
          <label style={styles.label}>Phone number
            <input name="customerPhone" value={form.customerPhone} onChange={handleChange} style={styles.input} required placeholder="98XXXXXXXX" />
          </label>
          <label style={styles.label}>Email (optional)
            <input name="customerEmail" type="email" value={form.customerEmail} onChange={handleChange} style={styles.input} />
          </label>
          <label style={styles.label}>Delivery address
            <textarea name="customerAddress" value={form.customerAddress} onChange={handleChange} style={{ ...styles.input, height: 80, resize: 'vertical' }} required />
          </label>

          {zones.length > 0 && (
            <label style={styles.label}>Delivery area
              <select value={zoneId} onChange={e => setZoneId(e.target.value)} style={styles.input} required>
                {zones.map(z => (
                  <option key={z.id} value={z.id}>{z.name} — {formatNpr(z.chargeNpr)}</option>
                ))}
              </select>
            </label>
          )}

          <div style={styles.label}>
            Payment method
            <div style={styles.paymentOptions}>
              {PAYMENT_METHODS.map(m => (
                <label
                  key={m.id}
                  style={{ ...styles.paymentCard, ...(paymentMethod === m.id ? styles.paymentCardActive : {}) }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    style={styles.paymentRadio}
                  />
                  <span>
                    <strong style={styles.paymentCardTitle}>{m.label}</strong>
                    <span style={styles.paymentCardHint}>{m.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {error && <p style={styles.errorText}>{error}</p>}

          <button type="submit" disabled={placing} style={{ ...styles.placeBtn, opacity: placing ? 0.6 : 1 }}>
            {placing ? 'Placing order…' : `Place order — ${formatNpr(total)}`}
          </button>
        </form>

        <div style={styles.orderSummary}>
          <h3 style={styles.summaryTitle}>Order summary</h3>
          {items.map(i => (
            <div key={i.productId} style={styles.summaryItem}>
              <span>{i.name} × {i.quantity}</span>
              <span className="price-mono">{formatNpr(i.unitPriceNpr * i.quantity)}</span>
            </div>
          ))}
          <div style={styles.summaryDivider} />
          <div style={styles.summaryItem}><span>Subtotal</span><span className="price-mono">{formatNpr(subtotal)}</span></div>
          {discount > 0 && <div style={{ ...styles.summaryItem, color: 'var(--danger)' }}><span>Discount</span><span className="price-mono">−{formatNpr(discount)}</span></div>}
          <div style={styles.summaryItem}>
            <span>Delivery {selectedZone ? `(${selectedZone.name})` : ''}</span>
            <span className="price-mono">{deliveryCharge > 0 ? formatNpr(deliveryCharge) : 'Free'}</span>
          </div>
          <div style={styles.summaryDivider} />
          <div style={{ ...styles.summaryItem, fontWeight: 700, fontSize: '1.05rem' }}><span>Total</span><span className="price-mono">{formatNpr(total)}</span></div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' },
  title: { fontSize: '1.5rem', fontWeight: 800, marginBottom: 24 },
  layout: { display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 32 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem', fontWeight: 600 },
  input: { border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 12px', fontSize: '0.95rem', background: 'var(--surface)' },
  paymentOptions: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 2 },
  paymentCard: {
    display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer',
    border: '1px solid var(--border-strong)', borderRadius: 10, padding: '12px 14px',
    background: 'var(--surface)', transition: 'border-color 0.15s ease, background 0.15s ease',
  },
  paymentCardActive: {
    borderColor: 'var(--accent)', background: 'rgba(184,134,58,0.06)',
  },
  paymentRadio: { marginTop: 3, flexShrink: 0 },
  paymentCardTitle: { display: 'block', fontSize: '0.92rem', fontWeight: 700, color: 'var(--ink)' },
  paymentCardHint: { display: 'block', fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)', marginTop: 2 },
  errorText: { color: 'var(--danger)', fontSize: '0.88rem', margin: 0 },
  placeBtn: { background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 26, padding: '14px 0', fontWeight: 700, fontSize: '1rem', marginTop: 8 },
  orderSummary: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 20, alignSelf: 'flex-start' },
  summaryTitle: { fontSize: '1rem', marginBottom: 14 },
  summaryItem: { display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '5px 0' },
  summaryDivider: { borderTop: '1px solid var(--border)', margin: '10px 0' },

  confirmBox: { maxWidth: 480, margin: '0 auto', textAlign: 'center' },
  successIcon: { width: 56, height: 56, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  confirmTitle: { fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 },
  orderCode: { fontSize: '1rem', marginBottom: 4 },
  confirmSub: { color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 28 },
  payBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 24, marginBottom: 24 },
  codBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 24 },
  codText: { color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: 20 },
  payTitle: { fontSize: '1.1rem', marginBottom: 16 },
  qrImage: { width: 220, height: 220, objectFit: 'contain', margin: '0 auto 16px', display: 'block', border: '1px solid var(--border)', borderRadius: 8, padding: 8 },
  noQr: { color: 'var(--danger)', fontSize: '0.88rem' },
  payInstructions: { color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5, marginTop: 8 },
  uploadBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 24, textAlign: 'left' },
  uploadLabel: { display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: 10 },
  fileInput: { display: 'block', width: '100%', marginBottom: 14, fontSize: '0.85rem' },
  uploadBtn: { width: '100%', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 24, padding: '12px 0', fontWeight: 700 },
  skipNote: { fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 12, textAlign: 'center' },
  linkText: { color: 'var(--accent-dark)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' },
  doneBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 24, textAlign: 'center' },
  doneText: { color: 'var(--accent-dark)', fontWeight: 600, marginBottom: 16 },
  continueBtn: { background: 'var(--surface-dark)', color: 'white', border: '1px solid var(--border-strong)', borderRadius: 24, padding: '10px 24px', fontWeight: 700 },
};