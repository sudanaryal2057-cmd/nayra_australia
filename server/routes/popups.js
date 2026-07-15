const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');
const { uploadProductImage } = require('../middleware/upload');

function serializePopup(p) {
  return {
    id: p.id,
    imageUrl: p.image_path ? `/uploads/products/${path.basename(p.image_path)}` : null,
    title: p.title,
    message: p.message,
    linkUrl: p.link_url,
    isActive: !!p.is_active,
    createdAt: p.created_at,
  };
}

// GET /api/popups - public, returns the single most recent active popup (or null)
router.get('/', (req, res) => {
  const popup = db.prepare('SELECT * FROM popups WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1').get();
  res.json(popup ? serializePopup(popup) : null);
});

// GET /api/popups/admin/all - admin sees every popup
router.get('/admin/all', requireStaff, (req, res) => {
  const popups = db.prepare('SELECT * FROM popups ORDER BY created_at DESC').all();
  res.json(popups.map(serializePopup));
});

// POST /api/popups - create a new popup (admin)
router.post('/', requireStaff, uploadProductImage.single('image'), (req, res) => {
  const { title, message, linkUrl, isActive } = req.body;
  const result = db.prepare(`
    INSERT INTO popups (image_path, title, message, link_url, is_active)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    req.file ? req.file.filename : null,
    title || null,
    message || null,
    linkUrl || null,
    (isActive === undefined || isActive === 'true' || isActive === true) ? 1 : 0
  );
  const created = db.prepare('SELECT * FROM popups WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(serializePopup(created));
});

// PUT /api/popups/:id - update popup, optionally replace image (admin)
router.put('/:id', requireStaff, uploadProductImage.single('image'), (req, res) => {
  const existing = db.prepare('SELECT * FROM popups WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Popup not found.' });

  const { title, message, linkUrl, isActive } = req.body;
  let imagePath = existing.image_path;
  if (req.file) {
    if (existing.image_path) {
      const oldPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
      fs.unlink(oldPath, () => {});
    }
    imagePath = req.file.filename;
  }

  db.prepare(`
    UPDATE popups SET image_path = ?, title = ?, message = ?, link_url = ?, is_active = ?
    WHERE id = ?
  `).run(
    imagePath,
    title !== undefined ? title : existing.title,
    message !== undefined ? message : existing.message,
    linkUrl !== undefined ? linkUrl : existing.link_url,
    isActive !== undefined ? (isActive === 'true' || isActive === true ? 1 : 0) : existing.is_active,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM popups WHERE id = ?').get(req.params.id);
  res.json(serializePopup(updated));
});

// DELETE /api/popups/:id (admin)
router.delete('/:id', requireStaff, (req, res) => {
  const existing = db.prepare('SELECT * FROM popups WHERE id = ?').get(req.params.id);
  if (existing && existing.image_path) {
    const imgPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
    fs.unlink(imgPath, () => {});
  }
  db.prepare('DELETE FROM popups WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
