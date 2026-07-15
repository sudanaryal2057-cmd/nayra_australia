const express = require('express');
const router = express.Router();
const path = require('path');
const db = require('../db/connection');
const { requireStaff, optionalCustomer } = require('../middleware/require-auth');
const { uploadPaymentScreenshot } = require('../middleware/upload');
const { hashPassword, verifyPassword, signCustomerToken } = require('../middleware/auth-utils');

function getOrderCodePrefix() {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'orderCodePrefix'").get();
  if (row && row.value && row.value.trim()) return row.value.trim().toUpperCase().slice(0, 5);
  return 'ORD';
}

function generateOrderCode() {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const date = new Date();
  const ymd = `${date.getFullYear().toString().slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  return `${getOrderCodePrefix()}-${ymd}-${rand}`;
}

function serializeOrder(order, includeItems = true) {
  const out = {
    id: order.id,
    orderCode: order.order_code,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    customerAddress: order.customer_address,
    deliveryZoneId: order.delivery_zone_id,
    deliveryZoneName: order.delivery_zone_name,
    deliveryChargeNpr: order.delivery_charge_npr,
    subtotalNpr: order.subtotal_npr,
    discountNpr: order.discount_npr,
    totalNpr: order.total_npr,
    paymentMethod: order.payment_method,
    paymentScreenshotUrl: order.payment_screenshot_path ? `/uploads/payments/${path.basename(order.payment_screenshot_path)}` : null,
    paymentStatus: order.payment_status,
    orderStatus: order.order_status,
    notes: order.notes,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  };
  if (includeItems) {
    out.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id).map(i => ({
      productId: i.product_id,
      productName: i.product_name,
      unitPriceNpr: i.unit_price_npr,
      quantity: i.quantity,
      lineTotalNpr: i.line_total_npr,
    }));
  }
  return out;
}

// ---------- CUSTOMER ACCOUNT (optional) ----------

// POST /api/orders/account/register
router.post('/account/register', (req, res) => {
  const { name, phone, password, email, address } = req.body;
  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Name, phone, and password are required.' });
  }
  const existing = db.prepare('SELECT id FROM customers WHERE phone = ?').get(phone.trim());
  if (existing) return res.status(409).json({ error: 'An account with this phone number already exists.' });
  const hash = hashPassword(password);
  const result = db.prepare(
    'INSERT INTO customers (name, phone, email, address, password_hash) VALUES (?, ?, ?, ?, ?)'
  ).run(name.trim(), phone.trim(), email || null, address || null, hash);
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  const token = signCustomerToken(customer);
  res.status(201).json({ token, customer: { id: customer.id, name: customer.name, phone: customer.phone } });
});

// POST /api/orders/account/login
router.post('/account/login', (req, res) => {
  const { phone, password } = req.body;
  const customer = db.prepare('SELECT * FROM customers WHERE phone = ?').get((phone || '').trim());
  if (!customer || !customer.password_hash || !verifyPassword(password, customer.password_hash)) {
    return res.status(401).json({ error: 'Incorrect phone number or password.' });
  }
  const token = signCustomerToken(customer);
  res.json({ token, customer: { id: customer.id, name: customer.name, phone: customer.phone } });
});

// ---------- CHECKOUT ----------

// POST /api/orders - place an order (guest or logged-in customer)
router.post('/', optionalCustomer, (req, res) => {
  const { customerName, customerPhone, customerEmail, customerAddress, deliveryZoneId, items, notes } = req.body;

  if (!customerName || !customerPhone || !customerAddress) {
    return res.status(400).json({ error: 'Name, phone, and address are required.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  // Resolve delivery zone & charge server-side (never trust client-supplied charge)
  let deliveryZone = null;
  if (deliveryZoneId) {
    deliveryZone = db.prepare('SELECT * FROM delivery_zones WHERE id = ? AND is_active = 1').get(deliveryZoneId);
    if (!deliveryZone) {
      return res.status(400).json({ error: 'Selected delivery area is no longer available. Please choose another.' });
    }
  }
  const deliveryCharge = deliveryZone ? deliveryZone.charge_npr : 0;

  // Validate products & compute totals server-side (never trust client prices)
  let subtotal = 0;
  let totalDiscount = 0;
  const lineItems = [];

  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(item.productId);
    if (!product) {
      return res.status(400).json({ error: `One of the items in your cart is no longer available.` });
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    if (product.stock < qty) {
      return res.status(400).json({ error: `Sorry, only ${product.stock} left in stock for "${product.name}".` });
    }
    const unitPrice = product.discount_percent > 0
      ? Math.round((product.price_npr * (1 - product.discount_percent / 100)) * 100) / 100
      : product.price_npr;
    const lineTotal = unitPrice * qty;
    const lineDiscount = (product.price_npr - unitPrice) * qty;

    subtotal += product.price_npr * qty;
    totalDiscount += lineDiscount;

    lineItems.push({
      productId: product.id,
      productName: product.name,
      unitPriceNpr: unitPrice,
      quantity: qty,
      lineTotalNpr: lineTotal,
    });
  }

  const total = subtotal - totalDiscount + deliveryCharge;
  const orderCode = generateOrderCode();
  const customerId = req.customer ? req.customer.id : null;

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_code, customer_id, customer_name, customer_phone, customer_email,
      customer_address, delivery_zone_id, delivery_zone_name, delivery_charge_npr,
      subtotal_npr, discount_npr, total_npr, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = insertOrder.run(
    orderCode, customerId, customerName.trim(), customerPhone.trim(),
    customerEmail || null, customerAddress.trim(),
    deliveryZone ? deliveryZone.id : null, deliveryZone ? deliveryZone.name : null, deliveryCharge,
    subtotal, totalDiscount, total, notes || null
  );
  const orderId = result.lastInsertRowid;

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, unit_price_npr, quantity, line_total_npr)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
  for (const li of lineItems) {
    insertItem.run(orderId, li.productId, li.productName, li.unitPriceNpr, li.quantity, li.lineTotalNpr);
    updateStock.run(li.quantity, li.productId);
  }

  db.prepare('INSERT INTO order_status_log (order_id, status, note) VALUES (?, ?, ?)')
    .run(orderId, 'placed', 'Order placed by customer.');

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json(serializeOrder(order));
});

// POST /api/orders/:orderCode/payment-screenshot - upload proof of payment
router.post('/:orderCode/payment-screenshot', uploadPaymentScreenshot.single('screenshot'), (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(req.params.orderCode);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (!req.file) return res.status(400).json({ error: 'Please attach a screenshot image.' });

  db.prepare(`
    UPDATE orders SET payment_screenshot_path = ?, payment_status = 'submitted', updated_at = datetime('now')
    WHERE id = ?
  `).run(req.file.filename, order.id);

  db.prepare('INSERT INTO order_status_log (order_id, status, note) VALUES (?, ?, ?)')
    .run(order.id, 'payment_submitted', 'Customer uploaded payment screenshot.');

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
  res.json(serializeOrder(updated));
});

// ---------- ORDER TRACKING (public, by phone) ----------

// GET /api/orders/track/:phone - all orders for a phone number
router.get('/track/:phone', (req, res) => {
  const phone = req.params.phone.trim();
  if (!phone) return res.status(400).json({ error: 'Phone number is required.' });
  const orders = db.prepare('SELECT * FROM orders WHERE customer_phone = ? ORDER BY created_at DESC').all(phone);
  res.json(orders.map(o => serializeOrder(o)));
});

// GET /api/orders/code/:orderCode - single order lookup by code (used by chatbot too)
router.get('/code/:orderCode', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(req.params.orderCode.trim().toUpperCase());
  if (!order) return res.status(404).json({ error: 'No order found with that code.' });
  res.json(serializeOrder(order));
});

// ---------- ADMIN ----------

// GET /api/orders/admin/all
router.get('/admin/all', requireStaff, (req, res) => {
  const { status, paymentStatus } = req.query;
  let query = 'SELECT * FROM orders WHERE 1=1';
  const params = [];
  if (status) { query += ' AND order_status = ?'; params.push(status); }
  if (paymentStatus) { query += ' AND payment_status = ?'; params.push(paymentStatus); }
  query += ' ORDER BY created_at DESC';
  const orders = db.prepare(query).all(...params);
  res.json(orders.map(o => serializeOrder(o, false)));
});

// GET /api/orders/admin/:id - full detail incl. items
router.get('/admin/:id', requireStaff, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(serializeOrder(order));
});

// PUT /api/orders/admin/:id/status - update order/payment status
router.put('/admin/:id/status', requireStaff, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const { orderStatus, paymentStatus, note } = req.body;
  const validOrderStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
  const validPaymentStatuses = ['pending', 'submitted', 'verified', 'failed'];

  if (orderStatus && !validOrderStatuses.includes(orderStatus)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    return res.status(400).json({ error: 'Invalid payment status.' });
  }

  db.prepare(`
    UPDATE orders SET
      order_status = COALESCE(?, order_status),
      payment_status = COALESCE(?, payment_status),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(orderStatus || null, paymentStatus || null, req.params.id);

  const logStatus = orderStatus || paymentStatus;
  db.prepare('INSERT INTO order_status_log (order_id, status, note) VALUES (?, ?, ?)')
    .run(req.params.id, logStatus, note || `Updated by staff (${req.staff.email}).`);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json(serializeOrder(updated));
});

module.exports = router;
