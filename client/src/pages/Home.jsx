import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import ProductCard from '../components/ProductCard';
import ProductRow from '../components/ProductRow';
import KineticText from '../components/KineticText';
import { useReveal } from '../hooks/useReveal';
import { useCountUp } from '../hooks/useCountUp';

// Tilts a card toward the cursor for a subtle 3D hover effect.
function handleCardTilt(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width - 0.5;
  const py = (e.clientY - rect.top) / rect.height - 0.5;
  el.style.transform = `translateY(-4px) rotateX(${py * -6}deg) rotateY(${px * 6}deg)`;
}
function resetCardTilt(e) {
  e.currentTarget.style.transform = '';
}

// Spawns a self-removing ripple span from the click point. Used on primary
// buttons/chips for a tactile "premium" press feel.
function handleButtonRipple(e) {
  const btn = e.currentTarget;
  const prevPosition = getComputedStyle(btn).position;
  if (prevPosition === 'static') btn.style.position = 'relative';
  btn.style.overflow = 'hidden';

  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.6;
  const ripple = document.createElement('span');
  ripple.className = 'btn-ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

function renderTrustIcon(icon) {
  switch (icon) {
    case 'truck':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7h13v10H3z" /><path d="M16 7l4 4v6" /><circle cx="7" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></svg>;
    case 'shield':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l8 3v5c0 5-3 8-8 9-5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>;
    case 'cash':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="10" rx="2" /><path d="M7 10h10M7 14h10" /><circle cx="12" cy="12" r="2" /></svg>;
    case 'users':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>;
    case 'glasses':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="14" r="3.2" /><circle cx="18" cy="14" r="3.2" /><path d="M9.2 14h5.6M2.5 14l1.4-6h2.4M21.5 14l-1.4-6h-2.4" /></svg>;
    case 'star':
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l2.6 5.9 6.4.6-4.8 4.3 1.4 6.2L12 16.9l-5.6 3.1 1.4-6.2L3 9.5l6.4-.6z" /></svg>;
    default:
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><path d="M12 7v5l3 3" /></svg>;
  }
}

const DEFAULT_TRUST_ITEMS = [
  { icon: 'truck', title: 'Free Delivery', subtitle: 'Across Nepal' },
  { icon: 'shield', title: '1 Year Warranty', subtitle: 'Premium Frames' },
  { icon: 'cash', title: 'Cash on Delivery', subtitle: 'Easy Payment' },
  { icon: 'users', title: '5000+ Customers', subtitle: 'Trusted Brand' },
];

const DEFAULT_VALUE_ITEMS = [
  { icon: 'sparkles', title: 'Premium craftsmanship', description: 'Curated frames built for comfort and clarity.' },
  { icon: 'shield', title: 'Trusted protection', description: 'UV400 and polarized lenses for everyday wear.' },
  { icon: 'heart', title: 'Personal service', description: 'Helpful guidance for every face shape and style.' },
];

// Placeholder press mentions for the infinite logo marquee. Swap these for
// settings.pressLogos (or real outlet names) once you have them — kept
// generic here since no real press placements were supplied.
const DEFAULT_PRESS_LOGOS = [
  'THE STYLE JOURNAL',
  'OPTIC WEEKLY',
  'NEPAL LIFESTYLE',
  'FRAME & FOCUS',
  'URBAN VISION',
  'DAILY ARCHIVE',
];

// Scroll-driven storytelling content for the sticky feature section. Each
// item pins the left column's headline while its own block is in view.
const DEFAULT_FEATURE_SHOWCASE = [
  {
    title: 'Precision-cut acetate',
    description: 'Each frame is milled from Italian acetate sheets, then hand-polished until the edges disappear against your skin.',
  },
  {
    title: 'Lenses that see everything, clearly',
    description: 'UV400 and polarized coatings cut glare without dulling color, so the world stays sharp in any light.',
  },
  {
    title: 'Fit that adapts to you',
    description: 'Spring hinges and adjustable nose pads flex with your face instead of fighting it — comfortable from the first hour to the last.',
  },
];

function renderValueIcon(icon) {
  switch (icon) {
    case 'sparkles':
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" /><path d="M19 15l0.7 2.1L22 18l-2.3 0.8L19 21l-0.7-2.2L16 18l2.3-0.9L19 15z" /></svg>;
    case 'shield':
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l8 3v5c0 5-3 8-8 9-5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>;
    case 'heart':
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20s-7-4.35-9.5-8.5C.7 8 2 4.5 5.5 4c2-.3 3.7.7 4.5 2 .8-1.3 2.5-2.3 4.5-2C18 4.5 19.3 8 17.5 11.5 15 15.65 12 20 12 20z" /></svg>;
    default:
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><path d="M12 7v5l3 3" /></svg>;
  }
}

export default function Home() {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/categories').then(setCategories).catch(() => {});
    api.get('/products?bestSellers=true&limit=10').then(setBestSellers).catch(() => {});
    api.get('/products?newArrivals=true&limit=10').then(setNewArrivals).catch(() => {});
  }, []);

  // Keep the search box in sync if the navbar search bar changes the URL (e.g. ?search=...)
  useEffect(() => {
    const fromUrl = searchParams.get('search') || '';
    setSearch(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (activeCategory) params.set('category', activeCategory);
    if (search) params.set('search', search);
    api.get(`/products?${params.toString()}`)
      .then(setProducts)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [activeCategory, search]);

  const handleSearchChange = (value) => {
    setSearch(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('search', value); else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  const [toolbarRef, toolbarVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal();
  const [trustRef, trustVisible] = useReveal();

  const [statsReady, setStatsReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStatsReady(true), 900);
    return () => clearTimeout(t);
  }, []);
  const customersCount = useCountUp(5000, statsReady, 1300);
  const framesCount = useCountUp(150, statsReady, 1300);
  const ratingCount = useCountUp(4.9, statsReady, 1300, 1);

  const hasBgPhoto = (settings.heroImages && settings.heroImages.length > 0) || !!settings.heroImageUrl;

  // Whether there's anything at all to show in the best-sellers / new-arrivals
  // strip. When both are empty we skip rendering the wrapper entirely below,
  // instead of leaving an empty <div> that contributes to the dead-space gap
  // over the fixed background photo.
  const hasFeaturedRows = bestSellers.length > 0 || newArrivals.length > 0;

  const heroGlowRef = useRef(null);
  const heroSectionRef = useRef(null);
  const waveVideoRef = useRef(null);
  const scrollYRef = useRef(0);

  // Track scroll position passively; consumed inside the rAF loop below so we
  // get a real parallax (background moves slower than content) instead of
  // just a mouse-reactive glow.
  useEffect(() => {
    const onScroll = () => { scrollYRef.current = window.scrollY || window.pageYOffset || 0; };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const glow = heroGlowRef.current;
    if (!glow) return;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf;
    let mouseX = 0, mouseY = 0; // target offset from cursor, in px
    let curX = 0, curY = 0; // eased current offset
    const start = performance.now();

    const onMouseMove = (e) => {
      const rect = heroSectionRef.current
        ? heroSectionRef.current.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX = px * 30;
      mouseY = py * 20;
    };

    const tick = (now) => {
      const t = (now - start) / 1000;
      const scrollY = scrollYRef.current;
      // Gentle idle wave (always present) + eased cursor pull (wave-like lag)
      const waveX = Math.sin(t * 0.35) * 18;
      const waveY = Math.cos(t * 0.28) * 14;
      curX += ((waveX + mouseX) - curX) * 0.04;
      curY += ((waveY + mouseY - scrollY * 0.12) - curY) * 0.04;
      glow.style.transform = `translate(${curX.toFixed(1)}px, ${curY.toFixed(1)}px) scale(1.05)`;

      // True scroll parallax: the fixed wave video drifts slower than the
      // page and fades slightly as the hero scrolls away, instead of just
      // sitting static behind the content.
      if (waveVideoRef.current) {
        const shift = Math.min(scrollY * 0.18, 120);
        const fade = Math.max(0.25, 0.55 - scrollY / 1400);
        waveVideoRef.current.style.transform = `translateY(${shift.toFixed(1)}px) scale(1.04)`;
        waveVideoRef.current.style.opacity = fade.toFixed(2);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  // --- Sticky scroll-storytelling feature section ------------------------
  const featureShowcase = (settings.featureShowcase && settings.featureShowcase.length > 0)
    ? settings.featureShowcase
    : DEFAULT_FEATURE_SHOWCASE;
  const [activeFeature, setActiveFeature] = useState(0);
  const featureItemRefs = useRef([]);

  useEffect(() => {
    const els = featureItemRefs.current.filter(Boolean);
    if (els.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.featureIndex);
            if (!Number.isNaN(idx)) setActiveFeature(idx);
          }
        });
      },
      { threshold: 0.55, rootMargin: '-15% 0px -15% 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [featureShowcase.length]);

  const pressLogos = (settings.pressLogos && settings.pressLogos.length > 0) ? settings.pressLogos : DEFAULT_PRESS_LOGOS;

  return (
    <div>
      <style>{animationCss}</style>

      <div style={styles.waveWrap} aria-hidden="true">
        <video
          ref={waveVideoRef}
          style={styles.waveVideo}
          src="https://assets.mixkit.co/videos/25163/25163-720.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
        <div style={styles.waveVideoTint} />
        <div style={styles.sunlightShimmer} />
      </div>

      <section
        ref={heroSectionRef}
        style={hasBgPhoto ? styles.heroOverPhoto : styles.hero}
        className={`home-hero-section ${hasBgPhoto ? 'on-photo' : ''}`}
      >
        <div ref={heroGlowRef} style={hasBgPhoto ? { ...styles.heroGlow, ...styles.heroGlowOnPhoto } : styles.heroGlow} />
        <div style={styles.heroGrid} className="home-hero-grid">
          <div style={styles.heroInner} className="home-hero-inner">
            <p className="anim-fadeup" style={{ ...styles.heroEyebrow, animationDelay: '0s' }}>{settings.storeName}</p>
            <h1 className="home-hero-title" style={styles.heroTitle}><KineticText text="See Clearer" baseDelay={0.1} /></h1>
            <h1 className="home-hero-title" style={{ ...styles.heroTitle, color: 'var(--accent-dark)', marginTop: 4 }}><KineticText text="Live Bolder" baseDelay={0.42} /></h1>
            <p className="anim-fadeup home-hero-sub" style={{ ...styles.heroSub, animationDelay: '0.85s' }}>
              {settings.heroSubtitle || 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.'}
            </p>
            <div className="anim-fadeup home-hero-rating-wrap" style={{ ...styles.heroRatingWrap, animationDelay: '0.92s' }}>
              <div style={styles.heroRatingBox}>
                <span style={styles.heroStars}>★★★★★</span>
                <span style={styles.heroRatingValueText}>{settings.heroRatingValue ?? 4.9} / 5</span>
              </div>
              <div style={styles.heroRatingBox}>
                <span style={styles.heroReviewIcon}>💬</span>
                <span style={styles.heroLeftReview}>{(settings.heroReviewCount ?? 1200).toLocaleString('en-IN')}+ Reviews</span>
              </div>
            </div>
            <div className="anim-fadeup home-hero-cta-row" style={{ ...styles.heroCtaRow, animationDelay: '0.95s' }}>
              <span
                className="hover-lift home-hero-cta btn-press"
                style={styles.heroCta}
                onMouseDown={handleButtonRipple}
              >
                Shop the collection
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
              <Link to="/track" className="hover-lift btn-press" style={styles.heroCtaSecondary} onMouseDown={handleButtonRipple}>Track order</Link>
            </div>
            <div className="anim-fadeup" style={{ ...styles.heroStatsRow, animationDelay: '0.98s' }}>
              <div style={styles.heroStat}>
                <span style={styles.heroStatIcon}>{renderTrustIcon('users')}</span>
                <div>
                  <strong style={styles.heroStatNumber}>{Math.round(customersCount).toLocaleString('en-IN')}+</strong>
                  <span style={styles.heroStatLabel}>Happy Customers</span>
                </div>
              </div>
              <div style={styles.heroStat}>
                <span style={styles.heroStatIcon}>{renderTrustIcon('glasses')}</span>
                <div>
                  <strong style={styles.heroStatNumber}>{Math.round(framesCount)}+</strong>
                  <span style={styles.heroStatLabel}>Premium Frames</span>
                </div>
              </div>
              <div style={styles.heroStat}>
                <span style={styles.heroStatIcon}>{renderTrustIcon('star')}</span>
                <div>
                  <strong style={styles.heroStatNumber}>{ratingCount.toFixed(1)}/5</strong>
                  <span style={styles.heroStatLabel}>Average Rating</span>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.heroPhotoWrap}>
          <div style={hasBgPhoto ? styles.heroPhotoContainerOnPhoto : styles.heroPhotoContainer}>
            {!hasBgPhoto && (
              <div style={styles.heroPhotoPlaceholder}>
                <svg width="120" height="52" viewBox="0 0 120 52" fill="none" stroke="var(--accent-dark)" strokeWidth="2.5">
                  <circle cx="30" cy="26" r="20" />
                  <circle cx="90" cy="26" r="20" />
                  <path d="M50 22h20M8 20L2 14M112 20l6-6" strokeLinecap="round" />
                </svg>
              </div>
            )}

            {settings.promoBadgeVisible && (
              <div
                className="anim-fadeup home-float-card"
                style={{
                  ...styles.floatCard,
                  ...(hasBgPhoto ? styles.promoBadgeOverlayOnPhoto : styles.promoBadgeOverlay),
                  animationDelay: '0.88s',
                }}
              >
                <div style={styles.promoBadgeCircle}>
                  <span style={styles.promoBadgeText}>{settings.promoBadgeText || 'UP TO 40% OFF'}</span>
                </div>
                <div style={styles.promoBadgeRibbon}>
                  <span style={styles.promoBadgeSub}>{settings.promoBadgeSub || 'Summer Collection'}</span>
                </div>
              </div>
            )}

            <div
              className="anim-fadeup home-float-card"
              style={{
                ...styles.floatCard,
                ...(hasBgPhoto ? styles.featureCardOverlayOnPhoto : styles.featureCardOverlay),
                animationDelay: '0.9s',
              }}
            >
              <div style={styles.featureRow}>
                <span style={styles.featureIcon}>{renderTrustIcon('truck')}</span>
                <div>
                  <strong style={styles.featureTitle}>{settings.heroFeature1Title || 'UV400'}</strong>
                  <span style={styles.featureSubtitle}>{settings.heroFeature1Subtitle || 'Protection'}</span>
                </div>
              </div>
              <div style={styles.featureRow}>
                <span style={styles.featureIcon}>{renderTrustIcon('cash')}</span>
                <div>
                  <strong style={styles.featureTitle}>{settings.heroFeature2Title || 'Polarized Lens'}</strong>
                  <span style={styles.featureSubtitle}>{settings.heroFeature2Subtitle || 'Clear glare control'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
        </div>

      </section>

      <section
        ref={trustRef}
        className={`reveal ${trustVisible ? 'reveal-visible' : ''}`}
        style={hasBgPhoto ? { ...styles.trustStrip, ...styles.trustStripOnPhoto } : styles.trustStrip}
      >
        <div style={styles.trustInner}>
          {((settings.trustItems && settings.trustItems.length > 0) ? settings.trustItems : DEFAULT_TRUST_ITEMS).map((item, index) => (
            <span key={index} style={styles.trustItem}>
              <span style={styles.trustIcon} className="trust-icon-pulse">{renderTrustIcon(item.icon)}</span>
              <span>
                <strong style={styles.trustTitle}>{item.title || 'Trusted'}</strong>
                <span style={styles.trustSubtitle}>{item.subtitle || ''}</span>
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Infinite logo / press-mention marquee. Edges fade via a mask
          gradient so logos scroll in and out rather than clipping abruptly. */}
      <section style={styles.marqueeSection} aria-label="As featured in">
        <p style={styles.marqueeLabel}>As featured in</p>
        <div style={styles.marqueeViewport}>
          <div className="logo-marquee-track" style={styles.marqueeTrack}>
            <div className="logo-marquee-group" style={styles.marqueeGroup}>
              {pressLogos.map((logo, i) => (
                <span key={`a-${i}`} style={styles.marqueeItem}>{logo}</span>
              ))}
            </div>
            <div className="logo-marquee-group" style={styles.marqueeGroup} aria-hidden="true">
              {pressLogos.map((logo, i) => (
                <span key={`b-${i}`} style={styles.marqueeItem}>{logo}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Only render this wrapper at all when there's actually something to
          show (bestSellers/newArrivals not empty) -- no product => no gap.
          FIX: previously this was double-wrapped in its own "reveal"
          fade-in div ON TOP of the fade-in that ProductRow already does
          internally. Two independent IntersectionObservers had to BOTH
          fire before anything became visible; if the outer one didn't
          trigger (e.g. this div sat right at the top of the fixed-photo
          area with near-zero visible height until content settled), the
          row stayed invisible even though products existed. Removed the
          redundant outer reveal wrapper -- ProductRow handles its own
          reveal, so when there IS product data it now actually shows. */}
      {hasFeaturedRows && (
        <>
          {bestSellers.length > 0 && <ProductRow title="Best sellers" products={bestSellers} />}
          {newArrivals.length > 0 && <ProductRow title="New arrivals" products={newArrivals} />}
        </>
      )}

      <section
        ref={toolbarRef}
        className={`reveal ${toolbarVisible ? 'reveal-visible' : ''}`}
        style={hasBgPhoto ? { ...styles.toolbar, ...styles.toolbarOnPhoto } : styles.toolbar}
      >
        <div style={styles.toolbarInner}>
          <div style={styles.chips}>
            <button className="hover-lift btn-press" onMouseDown={handleButtonRipple} onClick={() => setActiveCategory(null)} style={activeCategory === null ? styles.chipActive : styles.chip}>All</button>
            {categories.map(c => (
              <button key={c.id} className="hover-lift btn-press" onMouseDown={handleButtonRipple} onClick={() => setActiveCategory(c.id)} style={activeCategory === c.id ? styles.chipActive : styles.chip}>
                {c.name}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search frames..."
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            className="search-anim"
            style={styles.searchInput}
          />
        </div>
      </section>

      <section ref={gridRef} className={`reveal ${gridVisible ? 'reveal-visible' : ''}`} style={styles.gridSection}>
        <h2 style={styles.allTitle}>All products</h2>
        {loading && <p style={styles.statusText}>Loading frames…</p>}
        {error && <p style={{ ...styles.statusText, color: 'var(--danger)' }}>{error}</p>}
        {!loading && !error && products.length === 0 && <p style={styles.statusText}>No products found. Check back soon.</p>}
        {!loading && !error && products.length > 0 && (
          <div style={styles.grid}>
            {products.map((p, i) => (
              <div
                key={p.id}
                className={`grid-item ${gridVisible ? 'grid-item-visible' : ''}`}
                style={{ transitionDelay: gridVisible ? `${Math.min(i, 12) * 0.05}s` : '0s' }}
                onMouseMove={handleCardTilt}
                onMouseLeave={resetCardTilt}
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={styles.valuesSection}>
        <h2 style={styles.valuesTitle}>{settings.aboutValuesTitle || 'Why customers choose us'}</h2>
        <div style={styles.valuesGrid} className="home-values-grid">
          {((settings.aboutValues && settings.aboutValues.length > 0) ? settings.aboutValues : DEFAULT_VALUE_ITEMS).map((item, i) => (
            <div key={i} style={styles.valueCard} className="value-card-hover">
              <span style={styles.valueIcon}>{renderValueIcon(item.icon)}</span>
              <div>
                <strong style={styles.valueCardTitle}>{item.title}</strong>
                <p style={styles.valueCardDesc}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Apple-style sticky scroll storytelling: the left column pins and
          swaps headline/copy as each right-hand block scrolls into view.
          Moved to the very bottom of the page, after the values section. */}
      <section style={styles.stickyFeatureSection} className="home-sticky-feature">
        <div style={styles.stickyFeatureInner} className="home-sticky-feature-inner">
          <div style={styles.stickyFeatureSticky} className="home-sticky-feature-sticky">
            <p style={styles.marqueeLabel}>Crafted to last</p>
            <h2 style={styles.stickyFeatureTitle}>{featureShowcase[activeFeature].title}</h2>
            <p style={styles.stickyFeatureDesc}>{featureShowcase[activeFeature].description}</p>
            <div style={styles.stickyFeatureDots}>
              {featureShowcase.map((_, i) => (
                <span key={i} style={i === activeFeature ? styles.stickyDotActive : styles.stickyDot} />
              ))}
            </div>
          </div>
          <div style={styles.stickyFeatureList}>
            {featureShowcase.map((item, i) => (
              <div
                key={i}
                ref={(el) => { featureItemRefs.current[i] = el; }}
                data-feature-index={i}
                style={{ ...styles.stickyFeatureItem, opacity: activeFeature === i ? 1 : 0.35 }}
                className="sticky-feature-item"
              >
                <span style={styles.stickyFeatureNumber}>{`0${i + 1}`}</span>
                <h3 style={styles.stickyFeatureItemTitle}>{item.title}</h3>
                <p style={styles.stickyFeatureItemDesc}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const animationCss = `
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.home-hero-section {
  min-height: clamp(420px, 44vh, 520px);
}
.home-hero-section.on-photo {
  min-height: auto;
}
.home-hero-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 40px;
}
.home-hero-inner {
  max-width: 520px;
}
.home-hero-title {
  text-transform: capitalize;
}
.home-hero-sub {
  max-width: 420px;
}
.home-promo-badge {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}
.home-trust-strip {
  padding: 10px 0 0;
}
.home-hero-cta-row {
  flex-wrap: wrap;
}
.home-hero-cta {
  min-width: 180px;
}

/* Button / chip micro-interactions -- ripple + press scale */
.btn-press {
  position: relative;
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.btn-press:active {
  transform: scale(0.96);
}
.btn-ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,0.45);
  transform: scale(0);
  opacity: 1;
  pointer-events: none;
  animation: rippleAnim 0.6s ease-out;
}
@keyframes rippleAnim {
  to { transform: scale(1); opacity: 0; }
}

/* Product / value card hover polish -- soft lift + shadow bloom */
.value-card-hover {
  transition: transform 0.35s cubic-bezier(0.2,0.8,0.2,1), box-shadow 0.35s ease;
}
.value-card-hover:hover {
  transform: translateY(-6px);
  box-shadow: 0 26px 50px rgba(20,24,42,0.12);
}

/* Infinite logo marquee */
.logo-marquee-track {
  display: flex;
  width: max-content;
  animation: marqueeScroll 30s linear infinite;
}
.logo-marquee-group {
  display: flex;
  align-items: center;
}
@keyframes marqueeScroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .logo-marquee-track { animation: none; }
}

/* Sticky scroll-storytelling feature section */
.home-sticky-feature-inner {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 64px;
  align-items: start;
}
.home-sticky-feature-sticky {
  position: sticky;
  top: 120px;
}
.sticky-feature-item {
  transition: opacity 0.5s ease;
}
@media (max-width: 900px) {
  .home-sticky-feature-inner {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .home-sticky-feature-sticky {
    position: static;
  }
}

@media (max-width: 960px) {
  .home-hero-section { padding: 42px 0 48px; }
  .home-hero-grid { padding: 0 20px; flex-direction: column; align-items: stretch; gap: 28px; }
  .home-hero-inner { max-width: 100%; }
  .home-promo-badge { margin: 22px 0; }
  .home-float-card { left: 50% !important; right: auto !important; transform: translateX(-50%) !important; width: min(90vw, 420px) !important; }
  .home-hero-sub { max-width: 100%; }
  .home-trust-strip { padding: 18px 0 2px; }
}
@media (max-width: 640px) {
  .home-hero-section { padding: 28px 0 32px; }
  .home-hero-title { font-size: 2.4rem; }
  .home-hero-grid { padding: 0 16px; gap: 18px; }
  .home-hero-cta-row { gap: 10px; }
  .home-hero-cta { width: 100%; justify-content: center; }
  .home-hero-cta + a { width: 100%; }
  .hero-summary-section, .hero-summary-inner { padding: 0; }
}

@keyframes floatY {
  from { transform: translateY(0); }
  to { transform: translateY(-6px); }
}

.letter-anim {
  opacity: 0;
  animation: letterUp 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
.grid-item {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.5s ease, transform 0.15s ease;
  transform-style: preserve-3d;
  will-change: transform;
}
.grid-item-visible {
  opacity: 1;
  transform: translateY(0);
}
.search-anim {
  transition: width 0.25s ease, box-shadow 0.25s ease;
}
.search-anim:focus {
  width: 260px;
}
`;

const styles = {
  hero: {
    position: 'relative', overflow: 'hidden',
    background: 'radial-gradient(ellipse 80% 60% at 30% 0%, rgba(251,240,218,0.55) 0%, rgba(255,252,246,0.35) 55%, rgba(255,252,246,0.35) 100%)',
    padding: '84px 0 24px',
  },
  heroOverPhoto: {
    position: 'relative', overflow: 'hidden',
    display: 'flex', alignItems: 'center',
    padding: '84px 0 24px',
  },
  heroGlow: {
    position: 'absolute', width: 460, height: 460, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,190,120,0.28) 0%, rgba(255,140,110,0.10) 45%, rgba(184,134,58,0) 72%)',
    top: '-140px', right: '-100px', pointerEvents: 'none', willChange: 'transform',
  },
  heroGlowOnPhoto: {
    background: 'radial-gradient(circle, rgba(255,225,180,0.30) 0%, rgba(255,255,255,0) 70%)',
  },
  waveWrap: {
    position: 'fixed', inset: 0,
    overflow: 'hidden', pointerEvents: 'none', zIndex: -3,
  },
  waveVideo: {
    position: 'absolute', inset: 0,
    width: '100%', height: '100%',
    objectFit: 'cover', objectPosition: 'center bottom',
    opacity: 0.55, willChange: 'transform, opacity',
  },
  waveVideoTint: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(180deg, rgba(251,240,218,0.28) 0%, rgba(255,209,150,0.10) 40%, rgba(127,217,196,0.10) 75%, rgba(79,184,201,0.14) 100%)',
  },
  sunlightShimmer: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(115deg, transparent 30%, rgba(255,244,214,0.35) 48%, transparent 66%)',
    backgroundSize: '250% 100%',
    animation: 'shimmer 7s ease-in-out infinite',
    mixBlendMode: 'screen',
  },
  heroGrid: {
    maxWidth: 1280, width: '100%', margin: '0 auto', position: 'relative', zIndex: 1,
    display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', justifyContent: 'space-between',
    padding: '0 24px',
  },
  heroInner: { flex: '0 0 45%', maxWidth: 540, textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  heroEyebrow: { fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-dark)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 14 },
  heroTitle: { fontSize: 'clamp(2.6rem, 6vw, 4.2rem)', fontWeight: 900, lineHeight: 1.02, color: 'var(--ink)', letterSpacing: '-0.03em', textTransform: 'capitalize' },
  heroSub: { fontSize: '0.98rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 420, margin: '18px 0 0' },
  heroCtaRow: { display: 'flex', gap: 12, justifyContent: 'flex-start', marginTop: 22, flexWrap: 'wrap' },
  heroStatsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))', gap: 14, marginTop: 24 },
  heroFeatureRow: { display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 },
  heroFeaturePill: {
    display: 'inline-flex', flexDirection: 'column', gap: 4,
    background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(184,134,58,0.18)',
    borderRadius: 20, padding: '12px 16px', minWidth: 170, boxShadow: '0 14px 30px rgba(20,24,42,0.08)',
  },
  heroFeatureTitle: { fontSize: '0.92rem', fontWeight: 700, color: 'var(--ink)' },
  heroFeatureText: { fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 },
  heroCta: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    background: 'var(--accent)', color: '#FFFCF6',
    border: '1px solid var(--accent)',
    fontSize: '0.92rem', fontWeight: 700, padding: '14px 28px', borderRadius: 28,
    boxShadow: '0 16px 40px rgba(184,134,58,0.18)', cursor: 'pointer',
  },
  heroCtaSecondary: {
    display: 'inline-flex', alignItems: 'center',
    background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--ink)',
    fontSize: '0.82rem', fontWeight: 700, padding: '12px 26px', borderRadius: 26,
    boxShadow: '0 12px 30px rgba(20,24,42,0.08)',
  },
  heroPhotoWrap: { flex: '0 0 55%', maxWidth: 720, display: 'flex', justifyContent: 'flex-end', minWidth: 320 },
  // Used when there's NO background photo -- reserves real vertical space
  // since the placeholder icon / floating cards need something to sit inside.
  heroPhotoContainer: { position: 'relative', width: '100%', height: 'clamp(380px, 46vw, 560px)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  // Used when there IS a full-bleed background photo. No fixed height here --
  // the photo itself is a fixed/absolute background, so this container should
  // only be as tall as its floating overlay cards need (auto), otherwise it
  // reserves empty space and pushes the rest of the page down (the "gap" bug).
  heroPhotoContainerOnPhoto: { position: 'relative', width: '100%', height: 'auto', minHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  promoBadgeOverlay: { position: 'absolute', top: '10%', right: '8%', width: 180, maxWidth: 180, zIndex: 20 },
  // Fixed px offsets instead of % of container height -- percentages break
  // once heroPhotoContainerOnPhoto's height collapses to auto.
  promoBadgeOverlayOnPhoto: { position: 'absolute', top: 0, right: '8%', width: 180, maxWidth: 180, zIndex: 20 },
  featureCardOverlay: { position: 'absolute', top: '42%', right: '8%', width: 'min(320px, 100%)', maxWidth: 320, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: 18, boxShadow: '0 24px 50px rgba(20,24,42,0.08)' },
  featureCardOverlayOnPhoto: { position: 'absolute', top: 160, right: '8%', width: 'min(320px, 100%)', maxWidth: 320, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: 18, boxShadow: '0 24px 50px rgba(20,24,42,0.08)' },
  ratingCardOverlay: { display: 'none' },
  floatCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, padding: 18, boxShadow: '0 28px 60px rgba(20,24,42,0.12)', animation: 'floatY 6s ease-in-out infinite alternate', minWidth: 220 },
  heroStat: { display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.94)', border: '1px solid rgba(184,134,58,0.14)', borderRadius: 22, padding: '14px 16px', textAlign: 'left', boxShadow: '0 18px 40px rgba(20,24,42,0.06)' },
  heroStatIcon: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 44, height: 44, borderRadius: 14, flexShrink: 0,
    background: 'rgba(184,134,58,0.1)',
    color: 'var(--accent-dark)',
  },
  heroStatNumber: { display: 'block', fontSize: '1.05rem', fontWeight: 700, color: 'var(--ink)' },
  heroStatLabel: { display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 },
  heroSummarySection: { background: 'var(--surface)', padding: '18px 24px 28px', marginTop: 20, borderRadius: 24, boxShadow: '0 12px 30px rgba(20,24,42,0.06)' },
  heroSummaryInner: { maxWidth: 1280, margin: '0 auto', display: 'flex', gap: 16, justifyContent: 'space-between', flexWrap: 'wrap', },
  heroSummaryStat: { flex: '1 1 180px', minWidth: 160, background: 'white', borderRadius: 20, padding: '18px 20px', textAlign: 'center', border: '1px solid rgba(184,134,58,0.1)', boxShadow: '0 18px 40px rgba(20,24,42,0.04)' },
  heroSummaryNumber: { display: 'block', fontSize: '1.1rem', fontWeight: 900, color: 'var(--accent-dark)', marginBottom: 6 },
  heroSummaryLabel: { display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)' },
  heroPhotoPlaceholder: {
    width: '100%', height: 'clamp(380px, 46vw, 560px)', maxWidth: 560, borderRadius: 20, background: 'var(--surface-alt)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  promoBanner: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
    padding: '14px 24px', background: 'var(--accent)', color: '#FFFCF6',
    fontSize: '0.92rem', fontWeight: 700, letterSpacing: '0.01em',
    textAlign: 'center', flexWrap: 'wrap',
  },
  promoBannerIcon: { fontSize: '0.8rem', opacity: 0.85 },
  promoBannerText: { maxWidth: 720 },
  trustStrip: { background: 'rgba(246,237,220,0.82)', borderTop: '1px solid var(--border)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' },
  trustStripOnPhoto: {
    background: 'transparent', borderTop: '1px solid rgba(0,0,0,0.08)',
  },
  trustInner: {
    maxWidth: 1280, margin: '0 auto', padding: '14px 24px', display: 'flex', gap: 18,
    justifyContent: 'flex-start', flexWrap: 'nowrap', overflowX: 'auto', WebkitOverflowScrolling: 'touch',
  },
  trustItem: { display: 'inline-flex', alignItems: 'center', gap: 14, minWidth: 220, flexShrink: 0, borderRadius: 24, padding: '18px 22px', background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(184,134,58,0.12)', color: 'var(--text-secondary)', boxShadow: '0 10px 30px rgba(20,24,42,0.06)' },
  trustIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: 16, background: 'rgba(184,134,58,0.1)', color: 'var(--accent-dark)' },
  trustTitle: { display: 'block', fontSize: '1.05rem', fontWeight: 700, color: 'var(--ink)' },
  trustSubtitle: { display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 3 },
  promoBadge: {
    display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6,
    background: 'transparent', borderRadius: 32, marginTop: 18,
  },
  promoBadgeCircle: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 120, height: 120, borderRadius: '50%', background: 'var(--accent)',
    border: '2px solid rgba(255,252,246,0.24)', boxShadow: '0 24px 45px rgba(184,134,58,0.18)',
    padding: 16,
  },
  promoBadgeRibbon: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    minWidth: 130, borderRadius: 9999, background: 'rgba(255,255,255,0.95)',
    border: '1px solid rgba(184,134,58,0.12)', padding: '8px 14px', boxShadow: '0 8px 20px rgba(20,24,42,0.06)',
  },
  promoBadgeText: { fontSize: '0.92rem', fontWeight: 800, color: '#FFFCF6', textAlign: 'center', lineHeight: 1.05, letterSpacing: '0.04em' },
  promoBadgeSub: { fontSize: '0.78rem', color: 'var(--ink)', letterSpacing: '0.08em', textTransform: 'uppercase' },

  // Infinite logo marquee
  marqueeSection: { padding: '36px 0', overflow: 'hidden' },
  marqueeLabel: { textAlign: 'center', fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 18 },
  marqueeViewport: {
    overflow: 'hidden',
    WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
    maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
  },
  marqueeTrack: { display: 'flex', width: 'max-content' },
  marqueeGroup: { display: 'flex', alignItems: 'center', gap: 56, paddingRight: 56 },
  marqueeItem: { fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.06em', color: 'var(--text-secondary)', opacity: 0.6, whiteSpace: 'nowrap' },

  // Sticky scroll-storytelling feature section
  stickyFeatureSection: { maxWidth: 1280, margin: '0 auto', padding: '64px 24px' },
  stickyFeatureInner: {},
  stickyFeatureSticky: { paddingTop: 12 },
  stickyFeatureTitle: { fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 900, color: 'var(--ink)', margin: '10px 0 14px', letterSpacing: '-0.02em' },
  stickyFeatureDesc: { fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 420 },
  stickyFeatureDots: { display: 'flex', gap: 8, marginTop: 24 },
  stickyDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--border-strong)', display: 'inline-block', transition: 'background 0.3s ease' },
  stickyDotActive: { width: 24, height: 8, borderRadius: 4, background: 'var(--accent)', display: 'inline-block', transition: 'all 0.3s ease' },
  stickyFeatureList: { display: 'flex', flexDirection: 'column', gap: 96, paddingBottom: 40 },
  stickyFeatureItem: { minHeight: '40vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 460 },
  stickyFeatureNumber: { fontSize: '0.82rem', fontWeight: 800, color: 'var(--accent-dark)', letterSpacing: '0.12em', marginBottom: 10 },
  stickyFeatureItemTitle: { fontSize: '1.5rem', fontWeight: 800, color: 'var(--ink)', margin: '0 0 10px' },
  stickyFeatureItemDesc: { fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 },

  toolbar: { borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'rgba(255,252,246,0.85)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', position: 'sticky', top: 65, zIndex: 40 },
  toolbarOnPhoto: {
    background: 'transparent',
    borderTop: '1px solid rgba(0,0,0,0.08)', borderBottom: '1px solid rgba(0,0,0,0.08)',
  },
  toolbarInner: {
    maxWidth: 1280, margin: '0 auto', padding: '14px 24px', display: 'flex', gap: 16,
    alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between',
  },
  chips: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  chip: { background: 'transparent', border: '1px solid var(--border-strong)', borderRadius: 20, padding: '6px 14px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--ink)', cursor: 'pointer' },
  chipActive: { background: 'var(--accent)', border: '1px solid var(--accent)', borderRadius: 20, padding: '6px 14px', fontSize: '0.85rem', fontWeight: 600, color: '#FFFCF6', cursor: 'pointer' },
  searchInput: { border: '1px solid var(--border-strong)', borderRadius: 20, padding: '7px 16px', fontSize: '0.85rem', minWidth: 200, background: 'var(--surface)' },
  gridSection: { maxWidth: 1280, margin: '0 auto', padding: '24px 24px 64px' },
  valuesSection: { maxWidth: 1280, margin: '0 auto', padding: '0 24px 64px' },
  valuesTitle: { fontSize: '1.3rem', fontWeight: 800, marginBottom: 18, color: 'var(--ink)' },
  valuesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 },
  valueCard: { display: 'flex', gap: 14, alignItems: 'flex-start', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(184,134,58,0.14)', borderRadius: 20, padding: '20px 22px' },
  valueIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 12, background: 'rgba(184,134,58,0.1)', color: 'var(--accent-dark)', flexShrink: 0 },
  valueCardTitle: { display: 'block', fontSize: '0.98rem', fontWeight: 700, color: 'var(--ink)', marginBottom: 4 },
  valueCardDesc: { fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 },
  allTitle: { fontSize: '1.3rem', fontWeight: 800, marginBottom: 18 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 20 },
  statusText: { textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0' },
  ratingCard: { display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: '16px 18px', width: 'fit-content', minWidth: 240, boxShadow: '0 18px 40px rgba(20,24,42,0.06)' },
  featureCard: { width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '18px', display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 18px 40px rgba(20,24,42,0.06)' },
  featureRow: { display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 10, borderBottom: '1px solid rgba(0,0,0,0.05)' },
  featureIcon: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 12, background: 'rgba(184,134,58,0.12)', color: 'var(--accent-dark)' },
  featureTitle: { display: 'block', fontSize: '0.92rem', fontWeight: 700, color: 'var(--ink)' },
  featureSubtitle: { display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 },
  ratingLeft: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' },
  ratingValue: { fontSize: '1.2rem', fontWeight: 800, color: 'var(--ink)' },
  ratingStars: { fontSize: '0.78rem', color: 'goldenrod', marginTop: 4, letterSpacing: '0.06em' },
  reviewText: { fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 6 },
  heroRatingWrap: { display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' },
  heroRatingBox: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '16px 22px', background: 'rgba(255,255,255,0.92)',
    border: '1px solid rgba(184,134,58,0.12)', borderRadius: 20,
    boxShadow: '0 18px 35px rgba(20,24,42,0.06)',
  },
  heroStars: { color: 'goldenrod', fontSize: '1.15rem', letterSpacing: '0.08em' },
  heroRatingValueText: { fontSize: '1rem', fontWeight: 700, color: 'var(--ink)' },
  heroReviewIcon: { fontSize: '1.1rem' },
  heroLeftReview: { fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 600 },
  avatarCol: { display: 'flex', alignItems: 'center' },
  avatarRow: { position: 'relative', height: 40, width: 140, display: 'flex', alignItems: 'center' },
  avatar: { position: 'absolute', width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid white', boxShadow: '0 4px 10px rgba(8,12,16,0.08)' },
  avatarMore: { display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-alt)', fontWeight: 700, color: 'var(--ink)' },
};