import { useEffect, useState } from 'react';
import { Truck, List, MapPin } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const STATUS_OPTIONS = ['accepted', 'delivery', 'delivered'];

export default function LogisticsDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const [deliveries, setDeliveries] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [toast, setToast] = useState('');

  const load = () => {
    api.get('/deliveries').then(r => { setDeliveries(r.data); setLoading(false); });
    api.get('/my-deliveries').then(r => setMyDeliveries(r.data));
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (delivery_id, status) => {
    setUpdating(delivery_id);
    try {
      await api.put('/delivery-status', {
        delivery_id, status,
        latitude: 40.7128 + (Math.random() - 0.5) * 10,
        longitude: -74.006 + (Math.random() - 0.5) * 10,
      });
      setToast('Status updated!');
      setTimeout(() => setToast(''), 2500);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  };

  const activeDeliveries = myDeliveries.filter(d => d.status !== 'delivered');
  const mapPoints = myDeliveries.filter(d => d.latitude && d.longitude && d.latitude !== 0);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-title">Logistics Menu</div>
        <button className={`sidebar-link ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
          <List size={18} /> All Deliveries
        </button>
        <button className={`sidebar-link ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>
          <Truck size={18} /> My Deliveries
        </button>
        <button className={`sidebar-link ${tab === 'map' ? 'active' : ''}`} onClick={() => setTab('map')}>
          <MapPin size={18} /> Delivery Map
        </button>
      </aside>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>Welcome, {user.name} 👋</h1>
          <p>Manage and track your delivery assignments.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><Truck size={22} /></div>
            <div><div className="stat-value">{deliveries.length}</div><div className="stat-label">Total Deliveries</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow"><Truck size={22} /></div>
            <div><div className="stat-value">{activeDeliveries.length}</div><div className="stat-label">Active</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><Truck size={22} /></div>
            <div><div className="stat-value">{myDeliveries.filter(d => d.status === 'delivered').length}</div><div className="stat-label">Completed</div></div>
          </div>
        </div>

        {tab === 'all' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>All Delivery Requests</h2>
            {loading ? <div className="loading"><div className="spinner" /></div> :
              deliveries.length === 0 ? <div className="empty-state"><Truck size={40} /><p>No deliveries yet.</p></div> : (
                <div className="table-wrapper">
                  <table className="table">
                    <thead><tr><th>Item</th><th>Requester</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {deliveries.map(d => (
                        <tr key={d.id}>
                          <td><strong>{d.item_name}</strong><br /><span style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>{d.description}</span></td>
                          <td>{d.requester_name}</td>
                          <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                          <td>
                            {d.status !== 'delivered' && (
                              <select className="form-control" style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
                                value={d.status}
                                onChange={e => updateStatus(d.id, e.target.value)}
                                disabled={updating === d.id}>
                                <option value={d.status} disabled>{d.status}</option>
                                {STATUS_OPTIONS.filter(s => s !== d.status).map(s => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            )}
                            {d.status === 'delivered' && <span style={{ color: 'var(--success)', fontSize: '0.82rem', fontWeight: 600 }}>✓ Done</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        {tab === 'mine' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>My Deliveries</h2>
            {myDeliveries.length === 0 ? <div className="empty-state"><Truck size={40} /><p>No deliveries assigned to you yet.</p></div> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {myDeliveries.map(d => (
                  <div className="card" key={d.id}>
                    <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{d.item_name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>For: {d.requester_name}</div>
                      </div>
                      <span className={`badge badge-${d.status}`}>{d.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'map' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>Delivery Locations</h2>
            <div className="map-container">
              <MapContainer center={[40.7128, -74.006]} zoom={4} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
                {mapPoints.map(d => (
                  <Marker key={d.id} position={[d.latitude, d.longitude]}>
                    <Popup><strong>{d.item_name}</strong><br />Status: {d.status}<br />For: {d.requester_name}</Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </>
        )}
      </main>
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </div>
  );
}
