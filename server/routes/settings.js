const express = require('express');
const router = express.Router();
const path = require('path');
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');
const { uploadProductImage } = require('../middleware/upload'); // reuse image upload config

function serializeValue(value) {
  if (typeof value === 'string') return value;
  if (value === undefined || value === null) return '';
  return JSON.stringify(value);
}

// GET /api/settings - public (store name, logo, QR code url, etc.)
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const settings = {};
  for (const r of rows) settings[r.key] = r.value;
  if (settings.qrImagePath) {
    settings.qrImageUrl = `/uploads/products/${path.basename(settings.qrImagePath)}`;
    delete settings.qrImagePath;
  }
  if (settings.logoImagePath) {
    settings.logoImageUrl = `/uploads/products/${path.basename(settings.logoImagePath)}`;
    delete settings.logoImagePath;
  }
  if (settings.heroImagePath) {
    settings.heroImageUrl = `/uploads/products/${path.basename(settings.heroImagePath)}`;
    delete settings.heroImagePath;
  }
  if (settings.heroImagePaths) {
    try {
      const filenames = JSON.parse(settings.heroImagePaths);
      settings.heroImages = filenames.map(f => `/uploads/products/${path.basename(f)}`);
    } catch {
      settings.heroImages = [];
    }
    delete settings.heroImagePaths;
  }
  if (settings.aboutImagePath) {
    settings.aboutImageUrl = `/uploads/products/${path.basename(settings.aboutImagePath)}`;
    delete settings.aboutImagePath;
  }
  // parse JSON arrays stored as strings
  if (settings.heroReviewAvatars) {
    try {
      settings.heroReviewAvatars = JSON.parse(settings.heroReviewAvatars);
    } catch {
      // leave as-is
    }
  }
  if (settings.trustItems) {
    try {
      settings.trustItems = JSON.parse(settings.trustItems);
    } catch {
      // leave as-is
    }
  }
  res.json(settings);
});

// PUT /api/settings - admin updates store info (text fields)
router.put('/', requireStaff, (req, res) => {
  const allowedKeys = [
    'storeName', 'storePhone', 'storeAddress', 'paymentInstructions', 'orderCodePrefix',
    'aboutTitle', 'aboutBody', 'aboutMissionTitle', 'aboutMissionBody',
    'aboutStat1Number', 'aboutStat1Label', 'aboutStat1Sub',
    'aboutStat2Number', 'aboutStat2Label', 'aboutStat2Sub',
    'aboutStat3Number', 'aboutStat3Label', 'aboutStat3Sub',
    'aboutValuesTitle', 'aboutValues',
    // hero rating & reviews
    'heroSubtitle', 'heroRatingValue', 'heroReviewCount', 'heroReviewAvatars', 'heroReviewAvatarsMoreCount',
    'heroFeature1Title', 'heroFeature1Subtitle', 'heroFeature2Title', 'heroFeature2Subtitle',
    // promo badge and trust items
    'promoBadgeVisible', 'promoBadgeText', 'promoBadgeSub', 'trustItems',
    'socialFacebook', 'socialInstagram', 'socialTiktok', 'socialWhatsapp',
  ];
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) {
      upsert.run(key, serializeValue(req.body[key]));
    }
  }
  res.json({ success: true });
});

// POST /api/settings/avatar-image - upload a single avatar image and return URL (admin)
router.post('/avatar-image', requireStaff, uploadProductImage.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach an avatar image.' });
  res.json({ url: `/uploads/products/${req.file.filename}` });
});

// POST /api/settings/qr-image - admin uploads the payment QR code image
router.post('/qr-image', requireStaff, uploadProductImage.single('qr'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach a QR code image.' });
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('qrImagePath', req.file.filename);
  res.json({ qrImageUrl: `/uploads/products/${req.file.filename}` });
});

// POST /api/settings/logo-image - admin uploads the store logo
router.post('/logo-image', requireStaff, uploadProductImage.single('logo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach a logo image.' });
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('logoImagePath', req.file.filename);
  res.json({ logoImageUrl: `/uploads/products/${req.file.filename}` });
});

// POST /api/settings/hero-image - admin uploads the homepage hero photo
router.post('/hero-image', requireStaff, uploadProductImage.single('hero'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach a photo.' });
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('heroImagePath', req.file.filename);
  res.json({ heroImageUrl: `/uploads/products/${req.file.filename}` });
});

// POST /api/settings/hero-images - admin uploads one or more homepage background photos
// (these rotate on the storefront). Appends to whatever is already stored.
router.post('/hero-images', requireStaff, uploadProductImage.array('images', 8), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'Please attach at least one photo.' });
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('heroImagePaths');
  let filenames = [];
  if (row) {
    try { filenames = JSON.parse(row.value); } catch { filenames = []; }
  }
  filenames = filenames.concat(req.files.map(f => f.filename));
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('heroImagePaths', JSON.stringify(filenames));
  res.json({ heroImages: filenames.map(f => `/uploads/products/${f}`) });
});

// POST /api/settings/hero-images/remove - admin removes one homepage background photo by its URL
router.post('/hero-images/remove', requireStaff, (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'Missing url.' });
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('heroImagePaths');
  let filenames = [];
  if (row) {
    try { filenames = JSON.parse(row.value); } catch { filenames = []; }
  }
  const target = path.basename(url);
  filenames = filenames.filter(f => f !== target);
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('heroImagePaths', JSON.stringify(filenames));
  res.json({ heroImages: filenames.map(f => `/uploads/products/${f}`) });
});

// POST /api/settings/upload-image - upload a generic image for hero layout items
router.post('/upload-image', requireStaff, uploadProductImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach an image.' });
  res.json({ url: `/uploads/products/${req.file.filename}` });
});

// POST /api/settings/about-image - admin uploads the About Us photo
router.post('/about-image', requireStaff, uploadProductImage.single('about'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach a photo.' });
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  upsert.run('aboutImagePath', req.file.filename);
  res.json({ aboutImageUrl: `/uploads/products/${req.file.filename}` });
});

module.exports = router;
