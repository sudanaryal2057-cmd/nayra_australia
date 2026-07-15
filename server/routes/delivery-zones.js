const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');

function serializeZone(z) {
  return {
    id: z.id,
    name: z.name,
    chargeNpr: z.charge_npr,
    isActive: z.is_active !== undefined ? !!z.is_active : true,
    sortOrder: z.sort_order,
  };
}

// GET /api/delivery-zones - public (active zones only, for checkout dropdown)
router.get('/', (req, res) => {
  const zones = db.prepare('SELECT id, name, charge_npr, is_active, sort_order FROM delivery_zones WHERE is_active = 1 ORDER BY sort_order ASC, name ASC').all();
  res.json(zones.map(serializeZone));
});

// GET /api/delivery-zones/admin/all - admin sees all zones including inactive
router.get('/admin/all', requireStaff, (req, res) => {
  const zones = db.prepare('SELECT * FROM delivery_zones ORDER BY sort_order ASC, name ASC').all();
  res.json(zones.map(serializeZone));
});

// POST /api/delivery-zones (admin)
router.post('/', requireStaff, (req, res) => {
  const { name, chargeNpr, sortOrder } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Zone name is required.' });
  const charge = parseFloat(chargeNpr);
  if (isNaN(charge) || charge < 0) return res.status(400).json({ error: 'Delivery charge must be a valid positive number.' });
  try {
    const result = db.prepare('INSERT INTO delivery_zones (name, charge_npr, sort_order) VALUES (?, ?, ?)')
      .run(name.trim(), charge, sortOrder ? parseInt(sortOrder, 10) : 0);
    const created = db.prepare('SELECT * FROM delivery_zones WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(serializeZone(created));
  } catch (e) {
    res.status(409).json({ error: 'A delivery zone with this name already exists.' });
  }
});

// PUT /api/delivery-zones/:id (admin)
router.put('/:id', requireStaff, (req, res) => {
  const existing = db.prepare('SELECT * FROM delivery_zones WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Delivery zone not found.' });

  const { name, chargeNpr, isActive, sortOrder } = req.body;
  const charge = chargeNpr !== undefined ? parseFloat(chargeNpr) : existing.charge_npr;
  if (isNaN(charge) || charge < 0) return res.status(400).json({ error: 'Delivery charge must be a valid positive number.' });

  db.prepare(`
    UPDATE delivery_zones SET name = ?, charge_npr = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    name !== undefined ? name.trim() : existing.name,
    charge,
    isActive !== undefined ? (isActive === 'true' || isActive === true ? 1 : 0) : existing.is_active,
    sortOrder !== undefined ? parseInt(sortOrder, 10) : existing.sort_order,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM delivery_zones WHERE id = ?').get(req.params.id);
  res.json(serializeZone(updated));
});

// DELETE /api/delivery-zones/:id (admin)
router.delete('/:id', requireStaff, (req, res) => {
  db.prepare('DELETE FROM delivery_zones WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
