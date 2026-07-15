const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { requireStaff } = require('../middleware/require-auth');
const { signCustomerToken } = require('../middleware/auth-utils');

function serializeCustomer(c) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    address: c.address,
    createdAt: c.created_at,
    lastLoginAt: c.last_login_at,
  };
}

// ---------- PUBLIC: passwordless phone auth ----------

// POST /api/customers/auth - phone + name only, no password.
// If the phone number already has an account, logs them in.
// If it's new, creates the account (name required).
router.post('/auth', (req, res) => {
  const phone = (req.body.phone || '').trim();
  const name = (req.body.name || '').trim();

  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required.' });
  }
  if (!/^[0-9+\-\s]{7,15}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }

  let customer = db.prepare('SELECT * FROM customers WHERE phone = ?').get(phone);

  if (customer) {
    // Existing account -> log in. Optionally refresh their display name if a new one was given.
    if (name && name !== customer.name) {
      db.prepare('UPDATE customers SET name = ? WHERE id = ?').run(name, customer.id);
      customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customer.id);
    }
    db.prepare("UPDATE customers SET last_login_at = datetime('now') WHERE id = ?").run(customer.id);
  } else {
    if (!name) {
      return res.status(400).json({ error: 'New here? Please enter your name to create an account.', needsName: true });
    }
    const result = db.prepare(
      "INSERT INTO customers (name, phone, last_login_at) VALUES (?, ?, datetime('now'))"
    ).run(name, phone);
    customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  }

  const token = signCustomerToken(customer);
  res.json({ token, customer: serializeCustomer(customer) });
});

// ---------- ADMIN ----------

// GET /api/customers/admin/all - list every registered user, with order stats
router.get('/admin/all', requireStaff, (req, res) => {
  const rows = db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count,
      (SELECT COALESCE(SUM(o.total_npr), 0) FROM orders o WHERE o.customer_id = c.id) AS total_spent
    FROM customers c
    ORDER BY c.created_at DESC
  `).all();
  res.json(rows.map(r => ({
    ...serializeCustomer(r),
    orderCount: r.order_count,
    totalSpentNpr: r.total_spent,
  })));
});

// GET /api/customers/admin/:id - single customer detail + their orders
router.get('/admin/:id', requireStaff, (req, res) => {
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!customer) return res.status(404).json({ error: 'User not found.' });
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(customer.id);
  res.json({
    ...serializeCustomer(customer),
    orders: orders.map(o => ({
      id: o.id,
      orderCode: o.order_code,
      totalNpr: o.total_npr,
      orderStatus: o.order_status,
      paymentStatus: o.payment_status,
      createdAt: o.created_at,
    })),
  });
});

module.exports = router;
