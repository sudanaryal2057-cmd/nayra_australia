const db = require('./connection');
const { hashPassword } = require('../middleware/auth-utils');

const OWNER_EMAIL = process.env.SEED_OWNER_EMAIL || 'admin@chasma.com';
const OWNER_PASSWORD = process.env.SEED_OWNER_PASSWORD || 'admin123';

function seed() {
  const existingOwner = db.prepare('SELECT id FROM staff WHERE email = ?').get(OWNER_EMAIL);
  if (!existingOwner) {
    const hash = hashPassword(OWNER_PASSWORD);
    db.prepare('INSERT INTO staff (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('Store Owner', OWNER_EMAIL, hash, 'owner');
    console.log(`✓ Created owner account: ${OWNER_EMAIL} / ${OWNER_PASSWORD}`);
    console.log('  IMPORTANT: Change this password after first login.');
  } else {
    console.log(`Owner account already exists: ${OWNER_EMAIL}`);
  }

  const categories = ['Sunglasses', 'Eyeglasses', 'Sports Eyewear', 'Kids'];
  const insertCat = db.prepare('INSERT OR IGNORE INTO categories (name) VALUES (?)');
  for (const c of categories) insertCat.run(c);
  console.log('✓ Sample categories ready:', categories.join(', '));

  const settingsDefaults = {
    storeName: 'Nayra Nepal',
    storePhone: '+977-9800000000',
    storeAddress: 'Kathmandu, Nepal',
    orderCodePrefix: 'NN',
    paymentInstructions: 'Scan the QR code with your banking app (eSewa / Khalti / mobile banking) and pay the exact amount shown. Then upload a screenshot of the payment confirmation below.',
  };
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING');
  for (const [k, v] of Object.entries(settingsDefaults)) upsert.run(k, v);
  console.log('✓ Default store settings ready.');

  const zones = [
    { name: 'Kathmandu Valley', charge: 100, sort: 1 },
    { name: 'Outside Valley', charge: 250, sort: 2 },
  ];
  const insertZone = db.prepare('INSERT OR IGNORE INTO delivery_zones (name, charge_npr, sort_order) VALUES (?, ?, ?)');
  for (const z of zones) insertZone.run(z.name, z.charge, z.sort);
  console.log('✓ Sample delivery zones ready:', zones.map(z => `${z.name} (रू${z.charge})`).join(', '));
}

seed();
