const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');
const { uploadProductImage } = require('../middleware/upload'); // reuse generic image upload config

function serializeBanner(b) {
  return {
    id: b.id,
    imageUrl: `/uploads/products/${path.basename(b.image_path)}`,
    title: b.title,
    subtitle: b.subtitle,
    linkUrl: b.link_url,
    sortOrder: b.sort_order,
    isActive: !!b.is_active,
  };
}

// GET /api/banners - public (active banners only, ordered for the carousel)
router.get('/', (req, res) => {
  const banners = db.prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all();
  res.json(banners.map(serializeBanner));
});

// GET /api/banners/admin/all - admin sees all banners including inactive
router.get('/admin/all', requireStaff, (req, res) => {
  const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC, id ASC').all();
  res.json(banners.map(serializeBanner));
});

// POST /api/banners - upload a new banner image (admin)
router.post('/', requireStaff, uploadProductImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please attach a banner image.' });
  const { title, subtitle, linkUrl, sortOrder } = req.body;
  const result = db.prepare(`
    INSERT INTO banners (image_path, title, subtitle, link_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.file.filename, title || null, subtitle || null, linkUrl || null, sortOrder ? parseInt(sortOrder, 10) : 0);
  const created = db.prepare('SELECT * FROM banners WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(serializeBanner(created));
});

// PUT /api/banners/:id - update banner text/order/active state, optionally replace image (admin)
router.put('/:id', requireStaff, uploadProductImage.single('image'), (req, res) => {
  const existing = db.prepare('SELECT * FROM banners WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Banner not found.' });

  const { title, subtitle, linkUrl, sortOrder, isActive } = req.body;
  let imagePath = existing.image_path;
  if (req.file) {
    const oldPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
    fs.unlink(oldPath, () => {});
    imagePath = req.file.filename;
  }

  db.prepare(`
    UPDATE banners SET image_path = ?, title = ?, subtitle = ?, link_url = ?, sort_order = ?, is_active = ?
    WHERE id = ?
  `).run(
    imagePath,
    title !== undefined ? title : existing.title,
    subtitle !== undefined ? subtitle : existing.subtitle,
    linkUrl !== undefined ? linkUrl : existing.link_url,
    sortOrder !== undefined ? parseInt(sortOrder, 10) : existing.sort_order,
    isActive !== undefined ? (isActive === 'true' || isActive === true ? 1 : 0) : existing.is_active,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM banners WHERE id = ?').get(req.params.id);
  res.json(serializeBanner(updated));
});

// DELETE /api/banners/:id (admin)
router.delete('/:id', requireStaff, (req, res) => {
  const existing = db.prepare('SELECT * FROM banners WHERE id = ?').get(req.params.id);
  if (existing) {
    const imgPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
    fs.unlink(imgPath, () => {});
  }
  db.prepare('DELETE FROM banners WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
