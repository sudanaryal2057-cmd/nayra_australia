# Nayra Nepal — Online Eyewear Store

A full storefront + admin panel for selling sunglasses/eyeglasses online in Nepal.

- **Storefront**: browse catalog, NPR pricing with discounts, cart, checkout with delivery-zone selection, QR payment + screenshot upload, order tracking by phone, order-status chatbot, homepage banner carousel, Best Sellers and New Arrivals rows.
- **Admin panel**: multi-staff logins, product management (photos, NPR price, discount %, stock, Best Seller flag), category management (add/rename/remove categories like "Kids", "Sunglasses" anytime), homepage banner management (upload/reorder/hide carousel images), delivery zone management (different delivery charge per area), order management (view customer details + payment screenshot, update status), staff management (owner only), store settings (logo upload, store name, QR code image, payment instructions).
- **Branding**: store name and logo are set once in Admin → Settings and automatically appear everywhere — navbar, browser tab title, admin sidebar, and the order-tracking chatbot.
- **Design**: dark premium theme throughout (storefront and admin), with a transparent overlay navbar on the homepage hero.

## Tech stack
- **Backend**: Node.js + Express, SQLite (using Node's built-in `node:sqlite` — no extra install needed), JWT auth, Multer for image uploads.
- **Frontend**: React + Vite, React Router. No UI framework — custom design system.

## Requirements
- Node.js **v22.5+** (needed for the built-in `node:sqlite` module). Check with `node --version`.

## First-time setup

### 1. Backend
```bash
cd server
npm install
node db/seed.js
```
This creates the database file (`server/db/chasma.db`), a default **owner login**, default store settings, and two sample delivery zones.

- Email: `admin@chasma.com`
- Password: `admin123`

**Change this password after your first login.** (You can also set `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` environment variables before running seed, to set your own from the start.)

### 2. Start the backend
```bash
cd server
npm start
```
Runs on `http://localhost:4000`.

### 3. Frontend
In a **new terminal**:
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173` — open this in your browser. It automatically forwards API calls to the backend on port 4000 (see `client/vite.config.js`).

## Using it

1. Go to `http://localhost:5173/admin/login` and log in with the owner account above.
2. Go to **Settings** →
   - Set your real **store name** (e.g. "Nayra Nepal") — this updates the navbar, browser tab, and admin sidebar instantly.
   - Upload your **logo** — replaces the text wordmark everywhere.
   - Set an **order code prefix** (e.g. "NN") — new orders will look like `NN-260625-AB12C`.
   - Upload your **payment QR code** image (the one customers scan to pay you).
3. Go to **Delivery zones** → edit the two sample zones (Kathmandu Valley / Outside Valley) or add your own areas with their own delivery charge.
4. Go to **Banners** → upload 2–4 wide images (1600×500px works well) for the homepage carousel. They slide automatically every few seconds.
5. Go to **Products** → add your first product: name, photo, price in NPR, discount %, stock. Tick "Mark as Best Seller" for products you want featured in the homepage "Best sellers" row. New products automatically show in "New arrivals" for 30 days — no action needed.
6. Go to **Staff** → add logins for your other staff members.
7. Visit `http://localhost:5173/` to see the live storefront with your branding, banners, and products.
8. Place a test order — you'll be asked to pick a delivery zone, see Subtotal/Discount/Delivery/Total broken out, then upload a fake payment screenshot.
9. Go back to **Orders** in the admin panel to see the order (with its delivery zone and screenshot) and mark it Verified / Processing / Shipped / Delivered.
10. Try the chat bubble (bottom-right corner) — type the order code it gave you, or your phone number, to see the status lookup work.

## Deploying it for real customers

Right now this only runs on your own computer. To put it on the internet so real customers can place orders, you'll need:

1. **Hosting** — a place to run the Node.js server continuously (e.g. a VPS, or a platform like Railway/Render).
2. **A domain name** — e.g. `nayranepal.com` or `nayranepal.com.np`.
3. Point the domain at your hosting, and serve the built frontend (`npm run build` inside `client/`) from the same server or a static host.

This is a separate step — ask and I'll walk through it when you're ready, since the exact steps depend on which host you pick.

## Notes
- Order codes look like `NN-260625-AB12C` (prefix + date + random code). The prefix is set in Settings.
- Delivery charge is resolved server-side from the selected zone — customers can't tamper with it from the browser.
- Stock decreases automatically when an order is placed; it does not restore automatically if you cancel an order (you can adjust stock manually in admin).
- Customer accounts are optional — checkout works as a guest using just name/phone/address.
- Payment confirmation is two-step by design: customer uploads a screenshot, then a staff member manually marks it Verified after checking it — there's no automatic bank integration yet.
- If you're upgrading from an older copy of this project, the database automatically adds the new delivery-related columns the first time the server starts — no manual migration needed.
