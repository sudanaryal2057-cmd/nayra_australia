const db = require('../db/connection');

const upsert = db.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");

const caseName = process.env.CASE || 'empty';

const files = [
  '/uploads/products/1783435716975-97f75c52afed08ab.jpg',
  '/uploads/products/1783435892716-05af17ce9a9461b5.jpg',
  '/uploads/products/1783435974606-05b5489c8c497462.jpg',
  '/uploads/products/1783436004892-f9a765f62886422f.jpg',
  '/uploads/products/1783436698954-e6b3cc7278a4bbca.jpg',
  '/uploads/products/1783436914680-dda7a5b90df284fd.jpeg',
];

let avatars = [];
let count = 1200;
let rating = 4.8;
let more = null;

if (caseName === 'empty') {
  avatars = [];
  rating = 4.8;
  count = 1200;
} else if (caseName === 'one') {
  avatars = files.slice(0, 1);
  rating = 4.9;
  count = 800;
} else if (caseName === 'two') {
  avatars = files.slice(0, 2);
  rating = 4.85;
  count = 950;
} else if (caseName === 'four') {
  avatars = files.slice(0, 4);
  rating = 4.9;
  count = 1200;
} else if (caseName === 'six') {
  avatars = files.slice(0, 6);
  rating = 4.7;
  count = 1500;
  more = 50;
}

upsert.run('heroReviewAvatars', JSON.stringify(avatars));
upsert.run('heroReviewCount', String(count));
upsert.run('heroRatingValue', String(rating));
if (more === null) upsert.run('heroReviewAvatarsMoreCount', null); else upsert.run('heroReviewAvatarsMoreCount', String(more));

console.log('seeded', caseName, 'avatars=', avatars.length);
