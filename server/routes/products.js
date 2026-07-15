const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');
const { uploadProductImage } = require('../middleware/upload');

const NEW_ARRIVAL_DAYS = 30;

function serializeProduct(p) {
  const discounted = p.discount_percent > 0
    ? Math.round((p.price_npr * (1 - p.discount_percent / 100)) * 100) / 100
    : p.price_npr;
  const createdMs = new Date(p.created_at.replace(' ', 'T') + 'Z').getTime();
  const isNewArrival = !isNaN(createdMs) && (Date.now() - createdMs) <= NEW_ARRIVAL_DAYS * 24 * 60 * 60 * 1000;
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    categoryId: p.category_id,
    priceNpr: p.price_npr,
    discountPercent: p.discount_percent,
    finalPriceNpr: discounted,
    stock: p.stock,
    imageUrl: p.image_path ? `/uploads/products/${path.basename(p.image_path)}` : null,
    isActive: !!p.is_active,
    isBestSeller: !!p.is_best_seller,
    isNewArrival,
    createdAt: p.created_at,
  };
}

// ---------- PUBLIC ----------

// GET /api/products - public catalog (active products only)
router.get('/', (req, res) => {
  const { category, search, bestSellers, newArrivals, limit } = req.query;
  let query = 'SELECT * FROM products WHERE is_active = 1';
  const params = [];
  if (category) {
    query += ' AND category_id = ?';
    params.push(Number(category));
  }
  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (bestSellers === 'true') {
    query += ' AND is_best_seller = 1';
  }
  if (newArrivals === 'true') {
    query += ` AND created_at >= datetime('now', '-${NEW_ARRIVAL_DAYS} days')`;
  }
  query += ' ORDER BY created_at DESC';
  if (limit && !isNaN(parseInt(limit, 10))) {
    query += ' LIMIT ?';
    params.push(parseInt(limit, 10));
  }
  const products = db.prepare(query).all(...params);
  res.json(products.map(serializeProduct));
});

// GET /api/products/:id - public single product
router.get('/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found.' });
  res.json(serializeProduct(p));
});

// ---------- ADMIN ----------

// GET /api/products/admin/all - admin sees all products including inactive
router.get('/admin/all', requireStaff, (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  res.json(products.map(serializeProduct));
});

// POST /api/products - create product with image (admin)
router.post('/', requireStaff, uploadProductImage.single('image'), (req, res) => {
  const { name, description, categoryId, priceNpr, discountPercent, stock, isBestSeller } = req.body;
  if (!name || !priceNpr) {
    return res.status(400).json({ error: 'Name and price are required.' });
  }
  const price = parseFloat(priceNpr);
  if (isNaN(price) || price < 0) {
    return res.status(400).json({ error: 'Price must be a valid positive number.' });
  }
  const discount = discountPercent ? parseFloat(discountPercent) : 0;
  if (discount < 0 || discount > 90) {
    return res.status(400).json({ error: 'Discount must be between 0 and 90%.' });
  }
  const imagePath = req.file ? req.file.filename : null;
  const result = db.prepare(`
    INSERT INTO products (name, description, category_id, price_npr, discount_percent, stock, image_path, is_best_seller)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name.trim(),
    description || '',
    categoryId ? Number(categoryId) : null,
    price,
    discount,
    stock ? parseInt(stock, 10) : 0,
    imagePath,
    (isBestSeller === 'true' || isBestSeller === true) ? 1 : 0
  );
  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(serializeProduct(created));
});

// PUT /api/products/:id - update product, optionally replacing image (admin)
router.put('/:id', requireStaff, uploadProductImage.single('image'), (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const { name, description, categoryId, priceNpr, discountPercent, stock, isActive, isBestSeller } = req.body;

  const price = priceNpr !== undefined ? parseFloat(priceNpr) : existing.price_npr;
  const discount = discountPercent !== undefined ? parseFloat(discountPercent) : existing.discount_percent;
  if (isNaN(price) || price < 0) return res.status(400).json({ error: 'Invalid price.' });
  if (isNaN(discount) || discount < 0 || discount > 90) return res.status(400).json({ error: 'Discount must be between 0 and 90%.' });

  let imagePath = existing.image_path;
  if (req.file) {
    if (existing.image_path) {
      const oldPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
      fs.unlink(oldPath, () => {});
    }
    imagePath = req.file.filename;
  }

  db.prepare(`
    UPDATE products SET
      name = ?, description = ?, category_id = ?, price_npr = ?,
      discount_percent = ?, stock = ?, image_path = ?, is_active = ?, is_best_seller = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    name !== undefined ? name.trim() : existing.name,
    description !== undefined ? description : existing.description,
    categoryId !== undefined ? (categoryId ? Number(categoryId) : null) : existing.category_id,
    price,
    discount,
    stock !== undefined ? parseInt(stock, 10) : existing.stock,
    imagePath,
    isActive !== undefined ? (isActive === 'true' || isActive === true ? 1 : 0) : existing.is_active,
    isBestSeller !== undefined ? (isBestSeller === 'true' || isBestSeller === true ? 1 : 0) : existing.is_best_seller,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(serializeProduct(updated));
});

// DELETE /api/products/:id (admin)
router.delete('/:id', requireStaff, (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  if (existing.image_path) {
    const imgPath = path.join(__dirname, '..', 'uploads', 'products', existing.image_path);
    fs.unlink(imgPath, () => {});
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
