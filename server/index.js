require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api/staff', require('./routes/staff'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/delivery-zones', require('./routes/delivery-zones'));
app.use('/api/banners', require('./routes/banners'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/popups', require('./routes/popups'));
app.use('/api/newsletter', require('./routes/newsletter'));

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Error handler (catches multer errors etc.)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.message && err.message.includes('image files')) {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File is too large. Maximum size is 8MB.' });
  }
  res.status(500).json({ error: 'Something went wrong on our end. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`Chasma Shop server running on http://localhost:${PORT}`);
});
