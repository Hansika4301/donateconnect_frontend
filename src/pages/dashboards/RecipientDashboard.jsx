import { useEffect, useState } from 'react';
import { Package, PlusCircle, List } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const STATUS_STEPS = ['pending', 'accepted', 'delivery', 'delivered'];

function StatusTracker({ status }) {
  const idx = STATUS_STEPS.indexOf(status);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '8px 0' }}>
      {STATUS_STEPS.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STATUS_STEPS.length - 1 ? 1 : 'none' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: i <= idx ? 'var(--primary)' : 'var(--gray-200)',
            color: i <= idx ? '#fff' : 'var(--gray-400)', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0
          }}>{i + 1}</div>
          {i < STATUS_STEPS.length - 1 && (
            <div style={{ flex: 1, height: 3, background: i < idx ? 'var(--primary)' : 'var(--gray-200)', minWidth: 20 }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function RecipientDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ item_name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/my-requests').then(r => { setRequests(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      await api.post('/request', form);
      setForm({ item_name: '', description: '' });
      setToast('Request submitted!');
      setTimeout(() => setToast(''), 3000);
      setTab('requests');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const pending = requests.filter(r => r.status === 'pending').length;
  const delivered = requests.filter(r => r.status === 'delivered').length;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-title">Recipient Menu</div>
        <button className={`sidebar-link ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
          <List size={18} /> My Requests
        </button>
        <button className={`sidebar-link ${tab === 'new' ? 'active' : ''}`} onClick={() => setTab('new')}>
          <PlusCircle size={18} /> New Request
        </button>
      </aside>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>Welcome, {user.name} 👋</h1>
          <p>Track your item requests and delivery status.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><Package size={22} /></div>
            <div><div className="stat-value">{requests.length}</div><div className="stat-label">Total Requests</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow"><Package size={22} /></div>
            <div><div className="stat-value">{pending}</div><div className="stat-label">Pending</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><Package size={22} /></div>
            <div><div className="stat-value">{delivered}</div><div className="stat-label">Delivered</div></div>
          </div>
        </div>

        {tab === 'new' && (
          <div className="card" style={{ maxWidth: 520 }}>
            <div className="card-body">
              <h2 style={{ fontWeight: 700, marginBottom: 20 }}>Submit a New Request</h2>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Item Name</label>
                  <input className="form-control" placeholder="e.g. Food supplies, Clothing, Medicine"
                    value={form.item_name} onChange={e => setForm({ ...form, item_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description (optional)</label>
                  <textarea className="form-control" placeholder="Describe your need in detail..."
                    value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <button className="btn btn-primary" type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === 'requests' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>My Requests</h2>
            {loading ? <div className="loading"><div className="spinner" /></div> :
              requests.length === 0 ? (
                <div className="empty-state"><Package size={40} /><p>No requests yet. Submit your first request!</p></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {requests.map(r => (
                    <div className="card" key={r.id}>
                      <div className="card-body">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--gray-900)' }}>{r.item_name}</div>
                            {r.description && <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 4 }}>{r.description}</p>}
                          </div>
                          <span className={`badge badge-${r.status}`}>{r.status}</span>
                        </div>
                        <StatusTracker status={r.status} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                          <span>Requested: {new Date(r.created_at).toLocaleDateString()}</span>
                          {r.logistics_name && <span>Handled by: <strong>{r.logistics_name}</strong></span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </>
        )}
      </main>
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </div>
  );
}
