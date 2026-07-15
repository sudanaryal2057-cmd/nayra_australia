import { Link } from 'react-router-dom';

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function ProductCard({ product }) {
  const hasDiscount = product.discountPercent > 0;

  return (
    <Link to={`/product/${product.id}`} style={styles.card} className="product-card">
      <div style={styles.imageWrap}>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} style={styles.image} className="product-card-image" />
        ) : (
          <div style={styles.placeholder}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--border-strong)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}
        {hasDiscount && <span style={styles.discountTag}>-{product.discountPercent}%</span>}
        {product.isBestSeller ? (
          <span style={styles.bestSellerTag}>Best seller</span>
        ) : product.isNewArrival ? (
          <span style={styles.newTag}>New</span>
        ) : null}
        {product.stock === 0 && <span style={styles.soldOut}>Sold out</span>}
      </div>

      <div style={styles.info}>
        <h3 style={styles.name}>{product.name}</h3>
        <div style={styles.priceRow}>
          <span className="price-mono" style={styles.finalPrice}>{formatNpr(product.finalPriceNpr)}</span>
          {hasDiscount && (
            <span className="price-mono" style={styles.originalPrice}>{formatNpr(product.priceNpr)}</span>
          )}
        </div>
      </div>

    </Link>
  );
}

const styles = {
  card: {
    display: 'block',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-card)',
  },
  imageWrap: {
    position: 'relative',
    aspectRatio: '1/1',
    background: 'var(--surface-alt)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  placeholder: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  discountTag: {
    position: 'absolute',
    top: 10,
    left: 10,
    background: 'var(--danger)',
    color: 'white',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: 'var(--radius-sm)',
  },
  bestSellerTag: { position: 'absolute', top: 10, right: 10, background: 'var(--surface-dark)', color: 'white', fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: 'var(--radius-sm)' },
  newTag: {
    position: 'absolute',
    top: 10,
    right: 10,
    background: 'var(--accent)',
    color: 'white',
    fontSize: '0.68rem',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: 'var(--radius-sm)',
  },
  soldOut: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(22,24,28,0.55)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '0.85rem',
  },
  info: { padding: '14px 14px 16px' },
  name: {
    fontSize: '0.92rem',
    fontWeight: 700,
    marginBottom: 8,
    color: 'var(--ink)',
    lineHeight: 1.35,
    minHeight: '2.5em',
  },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  finalPrice: { fontSize: '1.02rem', color: 'var(--ink)' },
  originalPrice: { fontSize: '0.8rem', color: 'var(--text-tertiary)', textDecoration: 'line-through' },
};
