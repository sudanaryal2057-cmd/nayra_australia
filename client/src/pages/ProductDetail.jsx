import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useReveal } from '../hooks/useReveal';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [related, setRelated] = useState([]);
  const [relatedRef, relatedVisible] = useReveal();

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    api.get(`/products/${id}`)
      .then((data) => {
        setProduct(data);
        api.get(`/products?limit=4`).then((list) => setRelated(list.filter((item) => item.id !== data.id).slice(0, 3))).catch(() => setRelated([]));
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  // IMPORTANT: this hook must run on every render, even while loading or on
  // error, so it stays above the early returns below (Rules of Hooks).
  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.imageUrl].filter(Boolean);
    return list.length > 0 ? list : [];
  }, [product]);

  if (loading) return <div style={styles.statusWrap}><p>Loading…</p></div>;
  if (error || !product) return <div style={styles.statusWrap}><p style={{ color: 'var(--danger)' }}>{error || 'Product not found.'}</p></div>;

  const hasDiscount = product.discountPercent > 0;
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.imageCol}>
        {images.length > 0 ? (
          <div style={styles.imageStack}>
            <img key={images[activeImage]} src={images[activeImage]} alt={product.name} style={styles.image} />
            {images.length > 1 && (
              <div style={styles.thumbRow}>
                {images.map((img, index) => (
                  <button key={`${img}-${index}`} onClick={() => setActiveImage(index)} style={{ ...styles.thumb, ...(index === activeImage ? styles.thumbActive : {}) }}>
                    <img src={img} alt="" style={styles.thumbImage} />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={styles.placeholder}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--border-strong)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}
      </div>

      <div style={styles.infoCol}>
        <h1 className="anim-fadeup" style={{ ...styles.title, animationDelay: '0.06s' }}>{product.name}</h1>

        <div className="anim-fadeup" style={{ ...styles.priceRow, animationDelay: '0.12s' }}>
          <span className="price-mono" style={styles.finalPrice}>{formatNpr(product.finalPriceNpr)}</span>
          {hasDiscount && (
            <>
              <span className="price-mono" style={styles.originalPrice}>{formatNpr(product.priceNpr)}</span>
              <span style={styles.discountBadge}>Save {product.discountPercent}%</span>
            </>
          )}
        </div>

        {product.description && <p className="anim-fadeup" style={{ ...styles.description, animationDelay: '0.18s' }}>{product.description}</p>}

        <p style={styles.stockNote}>
          {outOfStock ? (
            <span style={{ color: 'var(--danger)' }}>Out of stock</span>
          ) : (
            <span style={{ color: 'var(--accent-dark)' }}>{product.stock} in stock</span>
          )}
        </p>

        {!outOfStock && (
          <div style={styles.actionRow}>
            <div style={styles.qtyControl}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} style={styles.qtyBtn}>−</button>
              <span style={styles.qtyValue}>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={styles.qtyBtn}>+</button>
            </div>
            <button onClick={handleAdd} className="hover-lift" style={{ ...styles.addBtn, ...(added ? styles.addBtnSuccess : {}) }}>
              {added ? 'Added ✓' : 'Add to cart'}
            </button>
          </div>
        )}

        <button onClick={() => navigate('/')} style={styles.backLink}>← Back to shop</button>
      </div>

      {related.length > 0 && (
        <section ref={relatedRef} className={`reveal ${relatedVisible ? 'reveal-visible' : ''}`} style={styles.relatedSection}>
          <h2 style={styles.relatedTitle}>You may also like</h2>
          <div style={styles.relatedRow}>
            {related.map((item) => (
              <div key={item.id} style={styles.relatedCardWrap}>
                <a href={`/product/${item.id}`} style={styles.relatedCard}>
                  <img src={item.imageUrl || ''} alt={item.name} style={styles.relatedImage} />
                  <span style={styles.relatedName}>{item.name}</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 1000, margin: '0 auto', padding: '40px 24px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 },
  statusWrap: { padding: '80px 24px', textAlign: 'center' },
  imageCol: { background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  imageStack: { width: '100%', display: 'flex', flexDirection: 'column', gap: 12, padding: 12 },
  image: { width: '100%', height: '100%', minHeight: 360, objectFit: 'cover', borderRadius: 'var(--radius-lg)', transform: 'translateZ(0)', transition: 'transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)', willChange: 'transform' },
  thumbRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  thumb: { border: '1px solid var(--border)', borderRadius: 10, padding: 3, background: 'var(--surface)', cursor: 'pointer' },
  thumbActive: { borderColor: 'var(--accent)', boxShadow: 'var(--shadow-card)' },
  thumbImage: { width: 56, height: 56, objectFit: 'cover', borderRadius: 8 },
  placeholder: { display: 'flex' },
  infoCol: { display: 'flex', flexDirection: 'column' },
  title: { fontSize: '1.7rem', fontWeight: 800, marginBottom: 16 },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20, flexWrap: 'wrap' },
  finalPrice: { fontSize: '1.6rem', color: 'var(--ink)' },
  originalPrice: { fontSize: '1.05rem', color: 'var(--text-tertiary)', textDecoration: 'line-through' },
  discountBadge: { background: 'var(--danger)', color: 'white', fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: 20 },
  description: { color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 },
  stockNote: { fontSize: '0.9rem', fontWeight: 600, marginBottom: 24 },
  actionRow: { display: 'flex', gap: 16, marginBottom: 32 },
  qtyControl: { display: 'flex', alignItems: 'center', border: '1px solid var(--border-strong)', borderRadius: 24, overflow: 'hidden' },
  qtyBtn: { background: 'var(--surface-alt)', border: 'none', width: 38, height: 44, fontSize: '1.1rem', fontWeight: 600 },
  qtyValue: { width: 40, textAlign: 'center', fontWeight: 600, fontFamily: 'var(--font-mono)' },
  addBtn: { flex: 1, background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 24, fontWeight: 700, fontSize: '1rem', padding: '0 24px', transition: 'transform 0.18s ease, box-shadow 0.18s ease' },
  addBtnSuccess: { boxShadow: '0 0 0 6px rgba(184,134,58,0.16)', transform: 'scale(1.01)' },
  backLink: { background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', padding: 0, textAlign: 'left', marginTop: 'auto' },
  relatedSection: { gridColumn: '1 / -1', marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border)' },
  relatedTitle: { fontSize: '1.1rem', marginBottom: 16 },
  relatedRow: { display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8, scrollSnapType: 'x proximity' },
  relatedCardWrap: { flex: '0 0 180px', scrollSnapAlign: 'start' },
  relatedCard: { display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 10, boxShadow: 'var(--shadow-card)' },
  relatedImage: { width: '100%', height: 140, objectFit: 'cover', borderRadius: 8 },
  relatedName: { fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink)' },
};