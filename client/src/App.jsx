import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import { StaffAuthProvider, useStaffAuth } from './context/StaffAuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PopupOffer from './components/PopupOffer';
import ChatWidget from './components/ChatWidget';
import Home from './pages/Home';
import About from './pages/About';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import TrackOrder from './pages/TrackOrder';

import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminProducts from './admin/AdminProducts';
import AdminCategories from './admin/AdminCategories';
import AdminOrders from './admin/AdminOrders';
import AdminOrderDetail from './admin/AdminOrderDetail';
import AdminDeliveryZones from './admin/AdminDeliveryZones';
import AdminBanners from './admin/AdminBanners';
import AdminStaff from './admin/AdminStaff';
import AdminSettings from './admin/AdminSettings';
import AdminUsers from './admin/AdminUsers';
import AdminPopups from './admin/AdminPopups';
import AdminAbout from './admin/AdminAbout';

// Fixed, full-page background photo that shows behind the hero, trust strip,
// and toolbar. Cycles through every photo the admin has uploaded (heroImages);
// falls back to the single legacy heroImageUrl if no set of photos exists.
function StorefrontBackground() {
  const { settings } = useSettings();
  const [scrollY, setScrollY] = useState(0);
  const [index, setIndex] = useState(0);

  const images = settings.heroImages && settings.heroImages.length > 0
    ? settings.heroImages
    : (settings.heroImageUrl ? [settings.heroImageUrl] : []);

  // Model photo stays at a steady, dominant opacity everywhere on the page
  // (top included), with the ocean video blending in subtly underneath at a
  // constant, gentle level rather than fading in/out as you scroll.
  const PHOTO_OPACITY = 0.82;

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIndex(0);
    if (images.length <= 1) return;
    const id = setInterval(() => setIndex(i => (i + 1) % images.length), 6000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images.length]);

  return (
    <>
      <div style={{ opacity: PHOTO_OPACITY }}>
        {images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            style={{
              ...layoutStyles.bgPhoto,
              opacity: i === index ? 1 : 0,
              transform: `translateY(${scrollY * 0.12}px) scale(1.08)`,
            }}
          />
        ))}
        <div style={layoutStyles.bgScrim} />
      </div>
    </>
  );
}

function StorefrontLayout({ children, transparentNav = false }) {
  const location = useLocation();

  return (
    <>
      <StorefrontBackground />
      <Navbar transparentOnTop={transparentNav} />
      <main key={location.pathname} className="route-page" style={{ flex: 1, position: 'relative' }}>{children}</main>
      <Footer />
      <ChatWidget />
      <PopupOffer />
    </>
  );
}

const layoutStyles = {
  bgPhoto: {
    position: 'fixed', inset: 0,
    width: '100%',
    // Was height: '100%' (== 100vh forever). That made the photo cover the
    // whole screen no matter how little real content sat on top of it, so
    // empty/short sections (e.g. no best sellers / new arrivals) left a big
    // dead stretch of just-photo-with-nothing-on-it. Bound it instead.
    height: 'min(100vh, 900px)',
    objectFit: 'cover', objectPosition: '65% 20%',
    filter: 'saturate(1.03)',
    willChange: 'transform, opacity',
    transition: 'opacity 1.2s ease',
    // Fade the bottom edge out smoothly instead of a hard cutoff, so it
    // blends into whatever section comes next regardless of that section's
    // height.
    maskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
    zIndex: -2,
  },
  bgScrim: {
    position: 'fixed', inset: 0,
    height: 'min(100vh, 900px)',
    background: 'rgba(255,252,246,0.32)',
    zIndex: -1,
  },
};

function ProtectedAdminRoute({ children }) {
  const { isLoggedIn } = useStaffAuth();
  if (!isLoggedIn) return <Navigate to="/admin/login" replace />;
  return children;
}

function AdminLoginRoute() {
  const { isLoggedIn } = useStaffAuth();
  if (isLoggedIn) return <Navigate to="/admin" replace />;
  return <AdminLogin />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StorefrontLayout transparentNav><Home /></StorefrontLayout>} />
      <Route path="/about" element={<StorefrontLayout><About /></StorefrontLayout>} />
      <Route path="/product/:id" element={<StorefrontLayout><ProductDetail /></StorefrontLayout>} />
      <Route path="/cart" element={<StorefrontLayout><Cart /></StorefrontLayout>} />
      <Route path="/checkout" element={<StorefrontLayout><Checkout /></StorefrontLayout>} />
      <Route path="/track" element={<StorefrontLayout><TrackOrder /></StorefrontLayout>} />

      <Route path="/admin/login" element={<AdminLoginRoute />} />
      <Route path="/admin" element={<ProtectedAdminRoute><AdminLayout><AdminDashboard /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/products" element={<ProtectedAdminRoute><AdminLayout><AdminProducts /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/categories" element={<ProtectedAdminRoute><AdminLayout><AdminCategories /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/orders" element={<ProtectedAdminRoute><AdminLayout><AdminOrders /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/orders/:id" element={<ProtectedAdminRoute><AdminLayout><AdminOrderDetail /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/delivery" element={<ProtectedAdminRoute><AdminLayout><AdminDeliveryZones /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/banners" element={<ProtectedAdminRoute><AdminLayout><AdminBanners /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/popups" element={<ProtectedAdminRoute><AdminLayout><AdminPopups /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/users" element={<ProtectedAdminRoute><AdminLayout><AdminUsers /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/about" element={<ProtectedAdminRoute><AdminLayout><AdminAbout /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/staff" element={<ProtectedAdminRoute><AdminLayout><AdminStaff /></AdminLayout></ProtectedAdminRoute>} />
      <Route path="/admin/settings" element={<ProtectedAdminRoute><AdminLayout><AdminSettings /></AdminLayout></ProtectedAdminRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <StaffAuthProvider>
        <CustomerAuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </CustomerAuthProvider>
      </StaffAuthProvider>
    </SettingsProvider>
  );
}