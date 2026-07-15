const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { hashPassword, verifyPassword, signStaffToken } = require('../middleware/auth-utils');
const { requireStaff, requireOwner } = require('../middleware/require-auth');

// POST /api/staff/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const staff = db.prepare('SELECT * FROM staff WHERE email = ?').get(email.toLowerCase().trim());
  if (!staff || !verifyPassword(password, staff.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  const token = signStaffToken(staff);
  res.json({
    token,
    staff: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
  });
});

// GET /api/staff/me
router.get('/me', requireStaff, (req, res) => {
  const staff = db.prepare('SELECT id, name, email, role FROM staff WHERE id = ?').get(req.staff.id);
  if (!staff) return res.status(404).json({ error: 'Account not found.' });
  res.json(staff);
});

// GET /api/staff - list all staff (owner only)
router.get('/', requireStaff, requireOwner, (req, res) => {
  const staff = db.prepare('SELECT id, name, email, role, created_at FROM staff ORDER BY created_at ASC').all();
  res.json(staff);
});

// POST /api/staff - create new staff account (owner only)
router.post('/', requireStaff, requireOwner, (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const existing = db.prepare('SELECT id FROM staff WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const finalRole = role === 'owner' ? 'owner' : 'staff';
  const hash = hashPassword(password);
  const result = db.prepare(
    'INSERT INTO staff (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(name.trim(), email.toLowerCase().trim(), hash, finalRole);
  res.status(201).json({
    id: result.lastInsertRowid,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    role: finalRole,
  });
});

// DELETE /api/staff/:id - remove a staff account (owner only)
router.delete('/:id', requireStaff, requireOwner, (req, res) => {
  const id = Number(req.params.id);
  if (id === req.staff.id) {
    return res.status(400).json({ error: "You can't remove your own account while logged in." });
  }
  const target = db.prepare('SELECT * FROM staff WHERE id = ?').get(id);
  if (!target) return res.status(404).json({ error: 'Staff account not found.' });
  db.prepare('DELETE FROM staff WHERE id = ?').run(id);
  res.json({ success: true });
});

module.exports = router;
