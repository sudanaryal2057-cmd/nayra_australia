const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');

// POST /api/newsletter/subscribe - public
router.post('/subscribe', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(email);
  if (existing) {
    return res.json({ success: true, alreadySubscribed: true });
  }
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ success: true });
});

// GET /api/newsletter/admin/all - admin
router.get('/admin/all', requireStaff, (req, res) => {
  const rows = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC').all();
  res.json(rows);
});

module.exports = router;
