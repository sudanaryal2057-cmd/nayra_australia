import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import useReveal from '../hooks/useReveal';

function ValueIcon({ iconName }) {
  switch (iconName) {
    case 'sparkles':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
          <path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14z" />
        </svg>
      );
    case 'shield':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l7 3v5c0 4.2-2.6 7.8-7 10-4.4-2.2-7-5.8-7-10V6l7-3z" />
        </svg>
      );
    case 'heart':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20s-7-4.35-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.65-7 10-7 10z" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
  }
}

export default function About() {
  const { settings } = useSettings();
  const hasContent = settings.aboutTitle || settings.aboutBody;

  const [statsRef, statsVisible] = useReveal();
  const [valuesRef, valuesVisible] = useReveal();
  const [contactRef, contactVisible] = useReveal();

  const heroTitle = settings.aboutTitle || 'Crafting Vision, Inspiring Confidence.';
  const heroBody = settings.aboutBody || `At ${settings.storeName}, we believe eyewear is more than vision correction. It is a reflection of confidence, personality, and everyday style.\n\nEvery frame is carefully selected to combine premium quality, lasting comfort, and timeless design — so you can see clearly while looking your absolute best.`;

  const statItems = [
    {
      number: settings.aboutStat1Number || '1000+',
      label: settings.aboutStat1Label || 'Happy Customers',
      sub: settings.aboutStat1Sub || 'Trusted by thousands across Nepal.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
        </svg>
      ),
    },
    {
      number: settings.aboutStat2Number || '500+',
      label: settings.aboutStat2Label || 'Premium Frames',
      sub: settings.aboutStat2Sub || 'Carefully selected quality eyewear.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="7" cy="12" r="4" />
          <circle cx="17" cy="12" r="4" />
        </svg>
      ),
    },
    {
      number: settings.aboutStat3Number || '4.9/5',
      label: settings.aboutStat3Label || 'Customer Rating',
      sub: settings.aboutStat3Sub || 'Rated excellent by our customers.',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
        </svg>
      ),
    },
  ];

  const values = Array.isArray(settings.aboutValues) && settings.aboutValues.length > 0
    ? settings.aboutValues
    : [
        {
          icon: 'sparkles',
          title: 'Premium craftsmanship',
          description: 'We curate every frame to balance comfort, clarity, and style from day one.',
        },
        {
          icon: 'shield',
          title: 'Thoughtful guidance',
          description: 'Our team helps you choose eyewear that fits your lifestyle and personality.',
        },
        {
          icon: 'heart',
          title: 'Community-first care',
          description: 'We believe in building lasting relationships with every customer we serve.',
        },
      ];

  const valueHeading = settings.aboutValuesTitle || 'What Drives Us';

  return (
    <div style={styles.wrap}>
      <style>{animationCss}</style>

      <section style={styles.hero}>
        <div style={styles.heroGrid}>
          <div style={styles.heroText}>
            <p className="anim-fadeup" style={{ ...styles.eyebrow, animationDelay: '0s' }}>
              About {settings.storeName}
            </p>
            <h1 className="anim-fadeup" style={{ ...styles.title, animationDelay: '0.12s' }}>
              {heroTitle}
            </h1>
            <div className="anim-fadeup" style={{ ...styles.underline, animationDelay: '0.3s' }} />
            <p className="anim-fadeup" style={{ ...styles.body, animationDelay: '0.4s' }}>
              {hasContent ? heroBody : heroBody}
            </p>
            <div className="anim-fadeup" style={{ ...styles.ctaRow, animationDelay: '0.55s' }}>
              <Link to="/" className="hover-lift" style={styles.ctaPrimary}>
                Explore Collection
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <a href="#our-mission" className="hover-lift" style={styles.ctaSecondary}>
                <span style={styles.playCircle}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                </span>
                Our Story
              </a>
            </div>
          </div>

          <div style={styles.heroImageCol}>
            {settings.aboutImageUrl ? (
              <img src={settings.aboutImageUrl} alt={`${settings.storeName} story`} style={styles.heroImage} />
            ) : (
              <div style={styles.heroImagePlaceholder}>
                <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="1.4">
                  <path d="M4 7h16" />
                  <path d="M7 3v4" />
                  <path d="M17 3v4" />
                  <rect x="4" y="7" width="16" height="12" rx="2" />
                  <path d="M8 12h8" />
                </svg>
              </div>
            )}

            {(settings.aboutMissionTitle || settings.aboutMissionBody) && (
              <div id="our-mission" style={styles.missionCard}>
                <div style={styles.missionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-dark)" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1" fill="var(--accent-dark)" />
                  </svg>
                </div>
                <div>
                  <p style={styles.missionEyebrow}>Our Mission</p>
                  <h2 style={styles.missionTitle}>{settings.aboutMissionTitle}</h2>
                  <p style={styles.missionBody}>{settings.aboutMissionBody}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        ref={statsRef}
        className={`reveal ${statsVisible ? 'reveal-visible' : ''}`}
        style={styles.statsSection}
      >
        <div style={styles.statsRow}>
          {statItems.map((item) => (
            <div key={item.label} style={styles.statItem}>
              <div style={styles.statIcon}>{item.icon}</div>
              <p style={styles.statNumber}>{item.number}</p>
              <p style={styles.statLabel}>{item.label}</p>
              <p style={styles.statSub}>{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        ref={valuesRef}
        className={`reveal ${valuesVisible ? 'reveal-visible' : ''}`}
        style={styles.valuesSection}
      >
        <p style={styles.valuesEyebrow}>Our Values</p>
        <h2 style={styles.valuesTitle}>{valueHeading}</h2>
        <div style={styles.valuesGrid}>
          {values.map((value) => (
            <div key={`${value.title}-${value.icon}`} style={styles.valueCard}>
              <div style={styles.valueIcon}>
                <ValueIcon iconName={value.icon} />
              </div>
              <h3 style={styles.valueTitle}>{value.title}</h3>
              <p style={styles.valueBody}>{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {(settings.storePhone || settings.storeAddress) && (
        <section
          ref={contactRef}
          className={`reveal ${contactVisible ? 'reveal-visible' : ''}`}
          style={styles.contactSection}
        >
          <h3 style={styles.contactTitle}>Get in touch</h3>
          {settings.storePhone && <p style={styles.contactLine}>📞 {settings.storePhone}</p>}
          {settings.storeAddress && <p style={styles.contactLine}>📍 {settings.storeAddress}</p>}
        </section>
      )}
    </div>
  );
}

const animationCss = `
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
.anim-fadeup {
  opacity: 0;
  animation: fadeUp 0.7s ease forwards;
}
.reveal {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.7s ease, transform 0.7s ease;
}
.reveal-visible {
  opacity: 1;
  transform: translateY(0);
}
.hover-lift {
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.hover-lift:hover {
  transform: translateY(-2px);
}
`;

const styles = {
  wrap: { maxWidth: 1280, margin: '0 auto', padding: '48px 24px 64px' },
  hero: { marginBottom: 56 },
  heroGrid: { display: 'flex', gap: 48, flexWrap: 'wrap', alignItems: 'flex-start' },
  heroText: { flex: '1 1 400px', maxWidth: 480, paddingTop: 16 },
  eyebrow: {
    fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-dark)',
    letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 14,
  },
  title: {
    fontSize: 'clamp(1.9rem, 4vw, 2.6rem)', fontWeight: 800, color: 'var(--ink)',
    letterSpacing: '-0.015em', lineHeight: 1.15, margin: 0,
  },
  underline: { width: 56, height: 3, background: 'var(--accent)', borderRadius: 2, margin: '18px 0' },
  body: { fontSize: '0.95rem', lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', marginBottom: 28 },
  ctaRow: { display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' },
  ctaPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    background: 'var(--accent)', color: '#FFFCF6',
    fontSize: '0.85rem', fontWeight: 700, padding: '13px 28px', borderRadius: 28,
  },
  ctaSecondary: {
    display: 'inline-flex', alignItems: 'center', gap: 10,
    color: 'var(--ink)', fontSize: '0.85rem', fontWeight: 700,
  },
  playCircle: {
    width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--border-strong)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-dark)',
  },
  heroImageCol: { flex: '1 1 420px', maxWidth: 560, position: 'relative' },
  heroImage: { width: '100%', maxHeight: 520, objectFit: 'cover', borderRadius: 'var(--radius-lg)' },
  heroImagePlaceholder: {
    width: '100%', height: 460, borderRadius: 'var(--radius-lg)', background: 'var(--surface-alt)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-dark)',
  },
  missionCard: {
    position: 'absolute', left: -24, bottom: -40, maxWidth: 380,
    display: 'flex', gap: 16, alignItems: 'flex-start',
    background: 'rgba(255,252,246,0.92)', backdropFilter: 'blur(6px)',
    borderRadius: 'var(--radius-lg)', padding: '24px 26px',
    boxShadow: 'var(--shadow-card-hover)',
  },
  missionIcon: {
    width: 44, height: 44, borderRadius: '50%', background: 'var(--surface)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    boxShadow: 'var(--shadow-card)',
  },
  missionEyebrow: { fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-dark)', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 6px' },
  missionTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--ink)', margin: '0 0 8px', lineHeight: 1.4 },
  missionBody: { fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap' },
  statsSection: { marginTop: 72, marginBottom: 56 },
  statsRow: {
    background: 'var(--surface-alt)', borderRadius: 'var(--radius-lg)', padding: '36px 28px',
    display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'space-around', textAlign: 'center',
  },
  statItem: { flex: '1 1 180px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  statIcon: {
    width: 40, height: 40, borderRadius: '50%', background: 'var(--surface)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  statNumber: { fontSize: '1.6rem', fontWeight: 800, color: 'var(--ink)', margin: 0, letterSpacing: '-0.01em' },
  statLabel: { fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-dark)', margin: '4px 0 2px' },
  statSub: { fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 },
  valuesSection: { textAlign: 'center', marginBottom: 48 },
  valuesEyebrow: { fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-dark)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10 },
  valuesTitle: { fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', fontWeight: 800, color: 'var(--ink)', margin: 0 },
  valuesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginTop: 28 },
  valueCard: {
    background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    padding: 24, boxShadow: 'var(--shadow-card)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left',
  },
  valueIcon: {
    width: 38, height: 38, borderRadius: '50%', background: 'var(--accent-light)', color: 'var(--accent-dark)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  valueTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--ink)', marginBottom: 6 },
  valueBody: { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 },
  contactSection: { textAlign: 'center', paddingBottom: 64 },
  contactTitle: { fontSize: '1rem', fontWeight: 700, marginBottom: 8 },
  contactLine: { fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '4px 0' },
};