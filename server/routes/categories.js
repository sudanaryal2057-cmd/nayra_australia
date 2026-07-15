const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');

// GET /api/categories - public
router.get('/', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
  res.json(categories);
});

// POST /api/categories (admin)
router.post('/', requireStaff, (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Category name is required.' });
  try {
    const result = db.prepare('INSERT INTO categories (name) VALUES (?)').run(name.trim());
    res.status(201).json({ id: result.lastInsertRowid, name: name.trim() });
  } catch (e) {
    res.status(409).json({ error: 'A category with this name already exists.' });
  }
});

// PUT /api/categories/:id - rename a category (admin)
router.put('/:id', requireStaff, (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Category name is required.' });
  const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  try {
    db.prepare('UPDATE categories SET name = ? WHERE id = ?').run(name.trim(), req.params.id);
    res.json({ id: Number(req.params.id), name: name.trim() });
  } catch (e) {
    res.status(409).json({ error: 'A category with this name already exists.' });
  }
});

// DELETE /api/categories/:id (admin)
router.delete('/:id', requireStaff, (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
