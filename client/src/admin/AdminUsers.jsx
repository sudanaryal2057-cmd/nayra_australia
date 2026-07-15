import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    api.get('/customers/admin/all', 'staff').then(setUsers).finally(() => setLoading(false));
  }, []);

  const openUser = async (u) => {
    setSelected(u);
    setDetail(null);
    setDetailLoading(true);
    try {
      const data = await api.get(`/customers/admin/${u.id}`, 'staff');
      setDetail(data);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Registered users</h1>
          <p style={styles.subtitle}>Everyone who has signed up on the storefront with their phone number.</p>
        </div>
      </div>

      {loading ? <p>Loading…</p> : (
        <div style={styles.table}>
          <div style={styles.tableHead}>
            <span>Name</span><span>Phone</span><span>Joined</span><span>Orders</span><span>Total spent</span>
          </div>
          {users.map(u => (
            <div key={u.id} style={styles.row} onClick={() => openUser(u)}>
              <span style={styles.userName}>{u.name}</span>
              <span>{u.phone}</span>
              <span style={styles.dim}>{new Date(u.createdAt).toLocaleDateString()}</span>
              <span>{u.orderCount}</span>
              <span className="price-mono">रू{u.totalSpentNpr.toLocaleString()}</span>
            </div>
          ))}
          {users.length === 0 && <p style={styles.emptyText}>No registered users yet.</p>}
        </div>
      )}

      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelected(null)} style={styles.closeBtn}>&times;</button>
            {detailLoading || !detail ? <p>Loading…</p> : (
              <>
                <h2 style={styles.modalTitle}>{detail.name}</h2>
                <p style={styles.modalSub}>{detail.phone}{detail.email ? ` · ${detail.email}` : ''}</p>
                {detail.address && <p style={styles.modalSub}>{detail.address}</p>}
                <p style={styles.modalSub}>Joined {new Date(detail.createdAt).toLocaleDateString()}</p>

                <h3 style={styles.ordersTitle}>Orders ({detail.orders.length})</h3>
                <div style={styles.ordersList}>
                  {detail.orders.map(o => (
                    <div key={o.id} style={styles.orderRow}>
                      <span className="price-mono">{o.orderCode}</span>
                      <span className="price-mono">रू{o.totalNpr.toLocaleString()}</span>
                      <span style={styles.statusTag}>{o.orderStatus}</span>
                    </div>
                  ))}
                  {detail.orders.length === 0 && <p style={styles.emptyText}>No orders yet.</p>}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  headerRow: { marginBottom: 20 },
  title: { fontSize: '1.5rem', marginBottom: 4 },
  subtitle: { fontSize: '0.85rem', color: 'var(--text-secondary)' },
  table: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  tableHead: {
    display: 'grid', gridTemplateColumns: '1.4fr 1.2fr 1fr 0.7fr 1fr', gap: 12, padding: '12px 18px',
    fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em',
    color: 'var(--text-tertiary)', borderBottom: '1px solid var(--border)',
  },
  row: {
    display: 'grid', gridTemplateColumns: '1.4fr 1.2fr 1fr 0.7fr 1fr', gap: 12, padding: '14px 18px',
    borderBottom: '1px solid var(--border)', fontSize: '0.88rem', cursor: 'pointer', alignItems: 'center',
  },
  userName: { fontWeight: 600 },
  dim: { color: 'var(--text-secondary)' },
  emptyText: { color: 'var(--text-secondary)', padding: 18 },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(43,33,22,0.45)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20,
  },
  modal: {
    background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '28px 26px',
    maxWidth: 480, width: '100%', maxHeight: '80vh', overflowY: 'auto', position: 'relative',
    boxShadow: 'var(--shadow-card-hover)', border: '1px solid var(--border)',
  },
  closeBtn: { position: 'absolute', top: 14, right: 14, background: 'transparent', border: 'none', fontSize: '1.4rem', color: 'var(--text-secondary)' },
  modalTitle: { fontSize: '1.2rem', marginBottom: 4 },
  modalSub: { fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '2px 0' },
  ordersTitle: { fontSize: '0.95rem', marginTop: 20, marginBottom: 10 },
  ordersList: { display: 'flex', flexDirection: 'column', gap: 8 },
  orderRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
    background: 'var(--surface-alt)', borderRadius: 8, padding: '9px 12px', fontSize: '0.85rem',
  },
  statusTag: { fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-dark)' },
};
