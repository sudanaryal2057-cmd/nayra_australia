import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStaffAuth } from '../context/StaffAuthContext';
import StoreLogo from '../components/StoreLogo';

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', exact: true },
  { path: '/admin/products', label: 'Products' },
  { path: '/admin/categories', label: 'Categories' },
  { path: '/admin/orders', label: 'Orders' },
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/banners', label: 'Banners' },
  { path: '/admin/popups', label: 'Popup offer' },
  { path: '/admin/about', label: 'About page' },
  { path: '/admin/delivery', label: 'Delivery zones' },
  { path: '/admin/staff', label: 'Staff', ownerOnly: true },
  { path: '/admin/settings', label: 'Settings' },
];

export default function AdminLayout({ children }) {
  const { staff, logout } = useStaffAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div style={styles.wrap}>
      <aside style={styles.sidebar}>
        <div style={styles.logoRow}><StoreLogo height={28} dark /></div>

        <nav style={styles.nav}>
          {NAV_ITEMS.filter(item => !item.ownerOnly || staff?.role === 'owner').map(item => {
            const active = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path} style={active ? styles.navLinkActive : styles.navLink}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={styles.userBox}>
          <p style={styles.userName}>{staff?.name}</p>
          <p style={styles.userRole}>{staff?.role === 'owner' ? 'Owner' : 'Staff'}</p>
          <button onClick={handleLogout} style={styles.logoutBtn}>Sign out</button>
        </div>
      </aside>

      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', minHeight: '100vh', background: 'var(--surface-alt)' },
  sidebar: {
    width: 224, background: 'var(--surface-dark)', color: 'white', display: 'flex',
    flexDirection: 'column', padding: '22px 16px', position: 'sticky', top: 0, height: '100vh',
  },
  logoRow: { display: 'flex', alignItems: 'center', marginBottom: 36, paddingLeft: 6 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  navLink: { padding: '10px 14px', borderRadius: 8, fontSize: '0.9rem', fontWeight: 500, color: 'rgba(255,255,255,0.7)' },
  navLinkActive: { padding: '10px 14px', borderRadius: 8, fontSize: '0.9rem', background: 'var(--accent)', color: 'white', fontWeight: 700 },
  userBox: { borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 16 },
  userName: { fontSize: '0.85rem', fontWeight: 600, margin: 0 },
  userRole: { fontSize: '0.72rem', opacity: 0.6, margin: '2px 0 12px' },
  logoutBtn: { width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: 6, padding: '8px 0', fontSize: '0.8rem', fontWeight: 600 },
  main: { flex: 1, padding: '32px 36px' },
};
