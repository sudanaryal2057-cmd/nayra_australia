const express = require('express');
const router = express.Router();
const db = require('../db/connection');

const STATUS_LABELS = {
  placed: 'Order placed — waiting for payment confirmation',
  processing: 'Payment confirmed — preparing your order',
  shipped: 'Shipped — on the way to you',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const PAYMENT_LABELS = {
  pending: 'waiting for you to upload a payment screenshot',
  submitted: 'screenshot received, waiting for our team to verify it',
  verified: 'payment verified',
  failed: 'payment could not be verified — please contact us',
};

function getExampleOrderCode() {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'orderCodePrefix'").get();
  const prefix = (row && row.value && row.value.trim()) ? row.value.trim().toUpperCase().slice(0, 5) : 'ORD';
  return `${prefix}-260624-AB12C`;
}

function extractOrderCode(text) {
  const match = text.match(/\b[A-Z]{2,5}-\d{6}-[A-Z0-9]{5}\b/i);
  return match ? match[0].toUpperCase() : null;
}

function extractPhone(text) {
  const match = text.match(/(?:\+?977[-\s]?)?(\d{10})/);
  return match ? match[1] : null;
}

function describeOrder(order) {
  const items = db.prepare('SELECT product_name, quantity FROM order_items WHERE order_id = ?').all(order.id);
  const itemList = items.map(i => `${i.product_name} x${i.quantity}`).join(', ');
  const statusLine = STATUS_LABELS[order.order_status] || order.order_status;
  const paymentLine = PAYMENT_LABELS[order.payment_status] || order.payment_status;
  return `Order ${order.order_code} (${itemList}) — Status: ${statusLine}. Payment: ${paymentLine}. Total: रू ${order.total_npr.toLocaleString('en-IN')}.`;
}

// POST /api/chatbot/message
router.post('/message', (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.json({ reply: `Please type your order code (like ${getExampleOrderCode()}) or your phone number, and I'll check the status for you.` });
  }

  const text = message.trim();
  const lower = text.toLowerCase();

  // Greeting
  if (/^(hi|hello|hey|namaste|नमस्ते)\b/i.test(text) && text.length < 20) {
    return res.json({
      reply: `Hi there! I can check your order status. Just send me your order code (e.g. ${getExampleOrderCode()}) or the phone number you ordered with.`,
    });
  }

  const orderCode = extractOrderCode(text);
  if (orderCode) {
    const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(orderCode);
    if (!order) {
      return res.json({ reply: `I couldn't find an order with code ${orderCode}. Please double-check the code and try again.` });
    }
    return res.json({ reply: describeOrder(order) });
  }

  const phone = extractPhone(text);
  if (phone) {
    const orders = db.prepare('SELECT * FROM orders WHERE customer_phone LIKE ? ORDER BY created_at DESC LIMIT 5').all(`%${phone}%`);
    if (orders.length === 0) {
      return res.json({ reply: `I couldn't find any orders for the phone number ${phone}. Please check the number, or make sure it's the same one used at checkout.` });
    }
    const lines = orders.map(describeOrder).join('\n\n');
    return res.json({ reply: `Here's what I found:\n\n${lines}` });
  }

  // Help / fallback intents
  if (/\b(cancel|refund)\b/i.test(lower)) {
    return res.json({ reply: "For cancellations or refunds, please share your order code and our team will get back to you directly. You can also call us during business hours." });
  }
  if (/\b(deliver|shipping|ship)\b/i.test(lower)) {
    return res.json({ reply: `Share your order code (e.g. ${getExampleOrderCode()}) or the phone number you used at checkout, and I'll check the delivery status for you.` });
  }

  return res.json({
    reply: `I can help track your order. Please send your order code (e.g. ${getExampleOrderCode()}) or your phone number, and I'll look it up.`,
  });
});

module.exports = router;
