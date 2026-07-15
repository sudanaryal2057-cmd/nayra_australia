import { useState, useEffect, useRef } from 'react';
import { useSettings } from '../context/SettingsContext';
import { extractDominantColor, darkenColor, rgbToCss } from '../lib/colorExtract';

const FALLBACK_COLOR = { r: 15, g: 31, b: 26 }; // deep teal-green, used until extraction finishes

export default function BannerCarousel({ banners }) {
  const { settings } = useSettings();
  const [index, setIndex] = useState(0);
  const [colors, setColors] = useState({}); // bannerId -> {r,g,b}
  const timerRef = useRef(null);
  const imgRefs = useRef({});

  useEffect(() => {
    if (banners.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex(i => (i + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timerRef.current);
  }, [banners.length]);

  if (!banners || banners.length === 0) return null;

  const goTo = (i) => {
    setIndex(i);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setIndex(prev => (prev + 1) % banners.length), 5500);
  };

  const handleImageLoad = (bannerId) => {
    const imgEl = imgRefs.current[bannerId];
    if (!imgEl) return;
    const color = extractDominantColor(imgEl);
    if (color) {
      setColors(prev => ({ ...prev, [bannerId]: color }));
    }
  };

  const activeColor = colors[banners[index]?.id] || FALLBACK_COLOR;
  const darkColor = darkenColor(activeColor, 0.78);

  return (
    <div style={{ ...styles.wrap, background: rgbToCss(darkColor), transition: 'background 0.8s ease' }}>
      <div style={styles.track}>
        {banners.map((b, i) => {
          const slideColor = colors[b.id] || FALLBACK_COLOR;
          const slideDark = darkenColor(slideColor, 0.55);
          return (
            <a
              key={b.id}
              href={b.linkUrl || undefined}
              style={{
                ...styles.slide,
                opacity: i === index ? 1 : 0,
                zIndex: i === index ? 1 : 0,
                cursor: b.linkUrl ? 'pointer' : 'default',
              }}
            >
              <img
                ref={el => { if (el) imgRefs.current[b.id] = el; }}
                src={b.imageUrl}
                alt={b.title || 'Banner'}
                onLoad={() => handleImageLoad(b.id)}
                style={styles.bgImage}
              />
              <div style={{
                ...styles.overlay,
                background: `linear-gradient(100deg, ${rgbToCss(slideDark, 0.85)} 0%, ${rgbToCss(slideDark, 0.55)} 40%, ${rgbToCss(slideDark, 0.15)} 75%)`,
              }} />

              <div style={styles.textBox}>
                <p style={styles.eyebrow}>{settings.storeName}</p>
                {b.title && <h2 style={styles.title}>{b.title}</h2>}
                {b.subtitle && <p style={styles.subtitle}>{b.subtitle}</p>}
                <div style={styles.ctaRow}>
                  <span style={styles.ctaPrimary}>
                    Shop the collection
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                  <span style={styles.ctaSecondary} onClick={(e) => { e.preventDefault(); window.location.href = '/track'; }}>
                    Track order
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {banners.length > 1 && (
        <div style={styles.dots}>
          {banners.map((b, i) => (
            <button
              key={b.id}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              style={i === index ? styles.dotActive : styles.dot}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { position: 'relative', width: '100%', overflow: 'hidden' },
  track: { position: 'relative', width: '100%', aspectRatio: '16/7', maxHeight: 480, minHeight: 280, overflow: 'hidden' },
  slide: { position: 'absolute', inset: 0, display: 'block', transition: 'opacity 0.9s ease' },
  bgImage: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' },
  overlay: { position: 'absolute', inset: 0 },
  textBox: {
    position: 'absolute', left: '6%', top: '50%', transform: 'translateY(-50%)',
    textAlign: 'left', width: '85%', maxWidth: 460, zIndex: 2,
  },
  eyebrow: {
    fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.75)', marginBottom: 12,
  },
  title: { fontSize: 'clamp(1.5rem, 4vw, 2.3rem)', fontWeight: 800, color: 'white', letterSpacing: '-0.015em', lineHeight: 1.12, margin: 0, textShadow: '0 2px 16px rgba(0,0,0,0.35)' },
  subtitle: { fontSize: '0.88rem', color: 'rgba(255,255,255,0.78)', lineHeight: 1.6, margin: '14px 0 0', maxWidth: 340, textShadow: '0 1px 10px rgba(0,0,0,0.35)' },
  ctaRow: { display: 'flex', gap: 12, marginTop: 22, flexWrap: 'wrap' },
  ctaPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    background: 'white', color: '#16181C',
    fontSize: '0.82rem', fontWeight: 700, padding: '12px 26px', borderRadius: 26,
  },
  ctaSecondary: {
    display: 'inline-flex', alignItems: 'center',
    background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.45)', color: 'white',
    fontSize: '0.82rem', fontWeight: 700, padding: '12px 26px', borderRadius: 26, cursor: 'pointer',
  },
  dots: { position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 3 },
  dot: { width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,255,255,0.4)', border: 'none', padding: 0 },
  dotActive: { width: 8, height: 8, borderRadius: '50%', background: 'white', border: 'none', padding: 0 },
};
