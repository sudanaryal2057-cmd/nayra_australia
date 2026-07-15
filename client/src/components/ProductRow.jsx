import ProductCard from './ProductCard';
import { useReveal } from '../hooks/useReveal';

export default function ProductRow({ title, products }) {
  const [rowRef, rowVisible] = useReveal();
  if (!products || products.length === 0) return null;

  return (
    <section ref={rowRef} className={`reveal ${rowVisible ? 'reveal-visible' : ''}`} style={styles.section}>
      <div style={styles.inner}>
        <h2 style={styles.title}>{title}</h2>
        <div style={styles.grid}>
          {products.map((p, index) => (
            <div key={p.id} style={{ ...styles.cardWrap, animationDelay: `${index * 0.05}s` }} className="stagger-children">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: { padding: '24px 0 22px' },
  inner: { maxWidth: 1280, margin: '0 auto', padding: '0 24px' },
  title: { fontSize: '1.3rem', fontWeight: 800, marginBottom: 18 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
    gap: 16,
  },
  cardWrap: {},
};