const db = require('../db/connection');
const path = require('path');

const upsertSettings = db.prepare("INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (name) VALUES (?)');
const insertProduct = db.prepare(`INSERT OR IGNORE INTO products (name, description, category_id, price_npr, discount_percent, stock, image_path, is_active, is_best_seller, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, datetime('now'), datetime('now'))`);
const insertBanner = db.prepare('INSERT OR IGNORE INTO banners (image_path, title, subtitle, link_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)');

function seedSettings() {
  const defaults = {
    storeName: 'Nayra Nepal',
    storePhone: '+977-9800000000',
    storeAddress: 'Thamel, Kathmandu',
    paymentInstructions: 'Scan the QR code with your banking app and upload the payment screenshot on checkout.',
    orderCodePrefix: 'NN',
    heroImagePath: '1783486520265-fb29c9b84d143156.jpg',
    heroRatingValue: '4.9',
    heroReviewCount: '1520',
    heroReviewAvatars: JSON.stringify([
      '/uploads/products/1783435716975-97f75c52afed08ab.jpg',
      '/uploads/products/1783435892716-05af17ce9a9461b5.jpg',
      '/uploads/products/1783435974606-05b5489c8c497462.jpg',
      '/uploads/products/1783436004892-f9a765f62886422f.jpg',
    ]),
    heroReviewAvatarsMoreCount: '76',
    heroSubtitle: 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.',
    heroFeature1Title: 'UV400',
    heroFeature1Subtitle: 'Protection',
    heroFeature2Title: 'Polarized Lens',
    heroFeature2Subtitle: 'Clear glare control',
    promoBadgeVisible: 'true',
    promoBadgeText: 'UP TO 40% OFF',
    promoBadgeSub: 'Summer Collection',
    trustItems: JSON.stringify([
      { icon: 'truck', title: 'Free Delivery', subtitle: 'Across Nepal' },
      { icon: 'shield', title: '1 Year Warranty', subtitle: 'Premium Frames' },
      { icon: 'cash', title: 'Cash on Delivery', subtitle: 'Easy Payment' },
      { icon: 'users', title: '5000+ Customers', subtitle: 'Trusted Brand' },
    ]),
    aboutTitle: 'Crafted for clear vision and bold style',
    aboutBody: 'Nayra Nepal brings premium eyewear to your doorstep with a focus on comfort, protection, and timeless design.',
    aboutMissionTitle: 'Our promise',
    aboutMissionBody: 'We deliver high-quality lenses and curated frames tailored for every Nepali lifestyle.',
    aboutValuesTitle: 'Why customers choose us',
    aboutValues: JSON.stringify([
      { icon: 'sparkles', title: 'Premium craftsmanship', description: 'Curated frames built for comfort and clarity.' },
      { icon: 'shield', title: 'Trusted protection', description: 'UV400 and polarized lenses for everyday wear.' },
      { icon: 'heart', title: 'Personal service', description: 'Helpful guidance for every face shape and style.' },
    ]),
  };

  for (const [key, value] of Object.entries(defaults)) {
    upsertSettings.run(key, value);
  }
  console.log('✓ Demo settings seeded');
}

function seedCatalog() {
  const categories = ['Sunglasses', 'Eyeglasses', 'Sports Eyewear', 'Kids'];
  categories.forEach(name => insertCategory.run(name));

  const categoryIds = {};
  const rows = db.prepare('SELECT id, name FROM categories').all();
  rows.forEach(row => { categoryIds[row.name] = row.id; });

  const products = [
    {
      name: 'Nayra Polarized Sunglasses',
      description: 'Lightweight frame with UV400 polarized lenses for crisp outdoor visibility.',
      category: 'Sunglasses',
      price: 2490,
      discount: 25,
      stock: 40,
      image: '1783435716975-97f75c52afed08ab.jpg',
      bestSeller: 1,
    },
    {
      name: 'Everyday Clear Eyeglasses',
      description: 'Classic rectangular frame designed for comfort and daily wear.',
      category: 'Eyeglasses',
      price: 1890,
      discount: 0,
      stock: 55,
      image: '1783435892716-05af17ce9a9461b5.jpg',
      bestSeller: 0,
    },
    {
      name: 'Adventure Sport Shades',
      description: 'Durable wraparound lenses with anti-glare coating for active days.',
      category: 'Sports Eyewear',
      price: 2990,
      discount: 15,
      stock: 32,
      image: '1783435974606-05b5489c8c497462.jpg',
      bestSeller: 1,
    },
    {
      name: 'Mini Vision Kids Glasses',
      description: 'Comfort-fit frames with protective lenses built for kids.',
      category: 'Kids',
      price: 1590,
      discount: 0,
      stock: 24,
      image: '1783436004892-f9a765f62886422f.jpg',
      bestSeller: 0,
    },
  ];

  for (const p of products) {
    insertProduct.run(
      p.name,
      p.description,
      categoryIds[p.category] || null,
      p.price,
      p.discount,
      p.stock,
      p.image,
      p.bestSeller
    );
  }
  console.log('✓ Demo products seeded');
}

function seedBanners() {
  const banners = [
    {
      image: '1783436698954-e6b3cc7278c4bbca.jpg',
      title: 'Summer Essentials',
      subtitle: 'Shop polarized and UV400 eyewear',
      link: '/products',
      sort: 1,
    },
    {
      image: '1783436914680-dda7a5b90df284fd.jpeg',
      title: 'New arrivals',
      subtitle: 'Fresh frames for every look',
      link: '/products',
      sort: 2,
    },
  ];
  for (const b of banners) {
    insertBanner.run(b.image, b.title, b.subtitle, b.link, b.sort);
  }
  console.log('✓ Demo banners seeded');
}

function main() {
  seedSettings();
  seedCatalog();
  seedBanners();
}

main();
