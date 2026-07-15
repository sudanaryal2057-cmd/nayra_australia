import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const SettingsContext = createContext(null);

const DEFAULTS = {
  storeName: 'Online Store',
  storePhone: '',
  storeAddress: '',
  paymentInstructions: '',
  orderCodePrefix: 'ORD',
  qrImageUrl: null,
  logoImageUrl: null,
  heroImageUrl: null,
  heroImages: [],
  heroLayout: null,
  aboutImageUrl: null,
  aboutTitle: '',
  aboutBody: '',
  aboutMissionTitle: '',
  aboutMissionBody: '',
  aboutStat1Number: '1000+',
  aboutStat1Label: 'Happy Customers',
  aboutStat1Sub: 'Trusted by thousands across Nepal.',
  aboutStat2Number: '500+',
  aboutStat2Label: 'Premium Frames',
  aboutStat2Sub: 'Carefully selected quality eyewear.',
  aboutStat3Number: '4.9/5',
  aboutStat3Label: 'Customer Rating',
  aboutStat3Sub: 'Rated excellent by our customers.',
  // Hero rating & reviews (editable from admin)
  heroRatingValue: 4.9,
  heroReviewCount: 1200,
  heroReviewAvatars: [],
  heroReviewAvatarsMoreCount: null,
  heroSubtitle: 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.',
  heroFeature1Title: 'UV400',
  heroFeature1Subtitle: 'Protection',
  heroFeature2Title: 'Polarized Lens',
  heroFeature2Subtitle: 'Clear glare control',
  aboutValuesTitle: 'What Drives Us',
  // Promo badge shown on hero (e.g. Up to 40% off)
  promoBadgeVisible: true,
  promoBadgeText: 'UP TO 40% OFF',
  promoBadgeSub: 'Summer Collection',
  // Trust strip items (rendered as small chips on homepage)
  trustItems: [
    { icon: 'truck', title: 'Free Delivery', subtitle: 'Across Nepal' },
    { icon: 'shield', title: '1 Year Warranty', subtitle: 'Premium Frames' },
    { icon: 'cash', title: 'Cash on Delivery', subtitle: 'Easy Payment' },
    { icon: 'users', title: '5000+ Customers', subtitle: 'Trusted Brand' },
  ],
  aboutValues: [
    { icon: 'sparkles', title: 'Premium craftsmanship', description: 'We curate every frame to balance comfort, clarity, and style from day one.' },
    { icon: 'shield', title: 'Thoughtful guidance', description: 'Our team helps you choose eyewear that fits your lifestyle and personality.' },
    { icon: 'heart', title: 'Community-first care', description: 'We believe in building lasting relationships with every customer we serve.' },
  ],
  socialFacebook: '',
  socialInstagram: '',
  socialTiktok: '',
  socialWhatsapp: '',
};

function normalizeSettings(data = {}) {
  const next = { ...DEFAULTS, ...data };

  if (Array.isArray(data.aboutValues)) {
    next.aboutValues = data.aboutValues;
  } else if (typeof data.aboutValues === 'string') {
    try {
      const parsed = JSON.parse(data.aboutValues);
      next.aboutValues = Array.isArray(parsed) ? parsed : DEFAULTS.aboutValues;
    } catch {
      next.aboutValues = DEFAULTS.aboutValues;
    }
  }

  next.heroImages = Array.isArray(data.heroImages) ? data.heroImages.filter(Boolean) : [];

  // heroReviewAvatars may be stored as JSON string from server
  if (Array.isArray(data.heroReviewAvatars)) {
    next.heroReviewAvatars = data.heroReviewAvatars;
  } else if (typeof data.heroReviewAvatars === 'string') {
    try {
      const parsed = JSON.parse(data.heroReviewAvatars);
      next.heroReviewAvatars = Array.isArray(parsed) ? parsed : DEFAULTS.heroReviewAvatars;
    } catch {
      next.heroReviewAvatars = DEFAULTS.heroReviewAvatars;
    }
  }

  if (data.heroRatingValue !== undefined && data.heroRatingValue !== null) {
    next.heroRatingValue = Number(data.heroRatingValue) || DEFAULTS.heroRatingValue;
  }
  if (data.heroReviewCount !== undefined && data.heroReviewCount !== null) {
    next.heroReviewCount = Number(data.heroReviewCount) || DEFAULTS.heroReviewCount;
  }
  if (data.heroReviewAvatarsMoreCount !== undefined) {
    next.heroReviewAvatarsMoreCount = data.heroReviewAvatarsMoreCount === null ? null : Number(data.heroReviewAvatarsMoreCount) || null;
  }

  // promo badge
  if (data.promoBadgeVisible !== undefined) next.promoBadgeVisible = data.promoBadgeVisible === 'false' ? false : Boolean(data.promoBadgeVisible);
  if (data.promoBadgeText !== undefined) next.promoBadgeText = data.promoBadgeText;
  if (data.promoBadgeSub !== undefined) next.promoBadgeSub = data.promoBadgeSub;

  // trust items may be JSON
  if (Array.isArray(data.trustItems)) {
    next.trustItems = data.trustItems;
  } else if (typeof data.trustItems === 'string') {
    try {
      const parsed = JSON.parse(data.trustItems);
      next.trustItems = Array.isArray(parsed) ? parsed : DEFAULTS.trustItems;
    } catch {
      next.trustItems = DEFAULTS.trustItems;
    }
  }

  if (data.heroLayout !== undefined && data.heroLayout !== null) {
    if (typeof data.heroLayout === 'object') {
      next.heroLayout = data.heroLayout;
    } else if (typeof data.heroLayout === 'string') {
      try {
        next.heroLayout = JSON.parse(data.heroLayout);
      } catch {
        next.heroLayout = null;
      }
    }
  }

  return next;
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.get('/settings')
      .then(data => setSettings(s => ({ ...s, ...normalizeSettings(data) })))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (settings.storeName) document.title = settings.storeName;
  }, [settings.storeName]);

  const refresh = () => api.get('/settings').then(data => setSettings(s => ({ ...s, ...normalizeSettings(data) }))).catch(() => {});

  return (
    <SettingsContext.Provider value={{ settings, loaded, refresh, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
