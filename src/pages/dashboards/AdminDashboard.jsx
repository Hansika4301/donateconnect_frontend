import { useEffect, useState } from 'react';
import { Users, LayoutGrid, Package, PlusCircle, Trash2, Shield, Box } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [campaignForm, setCampaignForm] = useState({ title: '', description: '', image_url: '', goal_amount: '' });
  const [formError, setFormError] = useState('');

  const load = async () => {
    const [s, u, c, d, r] = await Promise.all([
      api.get('/stats'), api.get('/users'), api.get('/campaigns'),
      api.get('/all-donations'), api.get('/all-requests'),
    ]);
    setStats(s.data); setUsers(u.data); setCampaigns(c.data);
    setDonations(d.data); setRequests(r.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/users/${id}`);
    setToast('User deleted'); setTimeout(() => setToast(''), 2500);
    load();
  };

  const deleteCampaign = async (id) => {
    if (!confirm('Delete this campaign?')) return;
    await api.delete(`/campaigns/${id}`);
    setToast('Campaign deleted'); setTimeout(() => setToast(''), 2500);
    load();
  };

  const createCampaign = async (e) => {
    e.preventDefault(); setFormError('');
    try {
      await api.post('/campaigns', campaignForm);
      setCampaignForm({ title: '', description: '', image_url: '', goal_amount: '' });
      setToast('Campaign created!'); setTimeout(() => setToast(''), 2500);
      setTab('campaigns'); load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create campaign');
    }
  };

  const sidebarItems = [
    { key: 'overview', label: 'Overview', icon: <Shield size={18} /> },
    { key: 'campaigns', label: 'Campaigns', icon: <LayoutGrid size={18} /> },
    { key: 'new-campaign', label: 'New Campaign', icon: <PlusCircle size={18} /> },
    { key: 'users', label: 'Users', icon: <Users size={18} /> },
    { key: 'donations', label: 'Item Donations', icon: <Box size={18} /> },
    { key: 'requests', label: 'Requests', icon: <Package size={18} /> },
  ];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-title">Admin Menu</div>
        {sidebarItems.map(item => (
          <button key={item.key} className={`sidebar-link ${tab === item.key ? 'active' : ''}`} onClick={() => setTab(item.key)}>
            {item.icon} {item.label}
          </button>
        ))}
      </aside>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage the entire DonationConnect platform.</p>
        </div>

        {tab === 'overview' && (
          <>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon blue"><Users size={22} /></div><div><div className="stat-value">{stats.total_users}</div><div className="stat-label">Total Users</div></div></div>
              <div className="stat-card"><div className="stat-icon cyan"><LayoutGrid size={22} /></div><div><div className="stat-value">{stats.total_campaigns}</div><div className="stat-label">Campaigns</div></div></div>
              <div className="stat-card"><div className="stat-icon green"><Box size={22} /></div><div><div className="stat-value">{Number(stats.total_items || 0).toLocaleString()}</div><div className="stat-label">Items Donated</div></div></div>
              <div className="stat-card"><div className="stat-icon yellow"><Package size={22} /></div><div><div className="stat-value">{stats.total_requests}</div><div className="stat-label">Requests</div></div></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div className="card"><div className="card-body">
                <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Donations</h3>
                {donations.slice(0, 5).map(d => (
                  <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
                    <span>{d.donor_name}</span>
                    <strong style={{ color: 'var(--primary)' }}>{d.quantity}x {d.item_name}</strong>
                  </div>
                ))}
              </div></div>
              <div className="card"><div className="card-body">
                <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Requests</h3>
                {requests.slice(0, 5).map(r => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: '0.875rem' }}>
                    <span>{r.item_name}</span>
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                  </div>
                ))}
              </div></div>
            </div>
          </>
        )}

        {tab === 'campaigns' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>All Campaigns</h2>
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Title</th><th>Goal</th><th>Items Donated</th><th>Created By</th><th>Action</th></tr></thead>
                <tbody>
                  {campaigns.map(c => (
                    <tr key={c.id}>
                      <td><strong>{c.title}</strong></td>
                      <td>{Number(c.goal_amount).toLocaleString()} items</td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>{Number(c.items_count || 0).toLocaleString()}</td>
                      <td>{c.creator_name || '—'}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => deleteCampaign(c.id)}><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'new-campaign' && (
          <div className="card" style={{ maxWidth: 560 }}>
            <div className="card-body">
              <h2 style={{ fontWeight: 700, marginBottom: 20 }}>Create New Campaign</h2>
              {formError && <div className="alert alert-error">{formError}</div>}
              <form onSubmit={createCampaign}>
                <div className="form-group">
                  <label className="form-label">Campaign Title</label>
                  <input className="form-control" placeholder="e.g. Food for Families" value={campaignForm.title}
                    onChange={e => setCampaignForm({ ...campaignForm, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" placeholder="Describe the campaign..."
                    value={campaignForm.description} onChange={e => setCampaignForm({ ...campaignForm, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input className="form-control" placeholder="https://images.unsplash.com/..."
                    value={campaignForm.image_url} onChange={e => setCampaignForm({ ...campaignForm, image_url: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Item Goal (total items needed)</label>
                  <input className="form-control" type="number" min="1" placeholder="e.g. 500"
                    value={campaignForm.goal_amount} onChange={e => setCampaignForm({ ...campaignForm, goal_amount: e.target.value })} required />
                </div>
                <button className="btn btn-primary" type="submit">Create Campaign</button>
              </form>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>All Users</h2>
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        {u.role !== 'admin' && (
                          <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}><Trash2 size={14} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'donations' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>All Item Donations</h2>
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Donor</th><th>Campaign</th><th>Item</th><th>Qty</th><th>Description</th><th>Date</th></tr></thead>
                <tbody>
                  {donations.map(d => (
                    <tr key={d.id}>
                      <td>{d.donor_name}</td>
                      <td>{d.campaign_title}</td>
                      <td><strong>{d.item_name}</strong></td>
                      <td><span style={{ fontWeight: 700, color: 'var(--primary)' }}>{d.quantity}</span></td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.82rem' }}>{d.description || '—'}</td>
                      <td>{new Date(d.donated_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'requests' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>All Requests</h2>
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Item</th><th>Requester</th><th>Status</th><th>Logistics</th><th>Date</th></tr></thead>
                <tbody>
                  {requests.map(r => (
                    <tr key={r.id}>
                      <td><strong>{r.item_name}</strong></td>
                      <td>{r.requester_name}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      <td>{r.logistics_name || '—'}</td>
                      <td>{new Date(r.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </div>
  );
}
