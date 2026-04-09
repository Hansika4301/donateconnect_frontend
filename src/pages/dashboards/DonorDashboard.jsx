import { useEffect, useState } from 'react';
import { Heart, LayoutGrid, Clock, Package } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import CampaignCard from '../../components/CampaignCard';
import DonateModal from '../../components/DonateModal';

const ITEM_ICONS = {
  rice: '🌾', flour: '🌾', food: '🍱', blanket: '🛏️', cloth: '👕',
  medicine: '💊', water: '💧', school: '📚', baby: '🍼', default: '📦',
};

function getItemIcon(name = '') {
  const lower = name.toLowerCase();
  for (const [key, icon] of Object.entries(ITEM_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return ITEM_ICONS.default;
}

export default function DonorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('campaigns');
  const [campaigns, setCampaigns] = useState([]);
  const [donations, setDonations] = useState([]);
  const [donateTarget, setDonateTarget] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

const load = async () => {
  try {
    console.log("Loading started");

    const campaignRes = await api.get('/campaigns');
    console.log("Campaigns:", campaignRes.data);

    const donationRes = await api.get('/my-donations');
    console.log("Donations:", donationRes.data);

    setCampaigns(campaignRes.data);
    setDonations(donationRes.data);

  } catch (err) {
    console.error("LOAD ERROR:", err);
  } finally {
    console.log("Loading finished");
    setLoading(false);
  }
};
  useEffect(() => { load(); }, []);

  const totalItems = donations.reduce((s, d) => s + Number(d.quantity), 0);
  const uniqueCampaigns = new Set(donations.map(d => d.campaign_id)).size;

  const handleSuccess = () => {
    setDonateTarget(null);
    setToast('Items donated successfully! 🎉');
    setTimeout(() => setToast(''), 3500);
    load();
  };

  const sidebarItems = [
    { key: 'campaigns', label: 'Browse Campaigns', icon: <LayoutGrid size={18} /> },
    { key: 'history', label: 'Donation History', icon: <Clock size={18} /> },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-title">Donor Menu</div>
        {sidebarItems.map(item => (
          <button key={item.key} className={`sidebar-link ${tab === item.key ? 'active' : ''}`} onClick={() => setTab(item.key)}>
            {item.icon} {item.label}
          </button>
        ))}
      </aside>
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>Welcome, {user.name} 👋</h1>
          <p>Make a difference today by donating items to a campaign.</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><Heart size={22} /></div>
            <div><div className="stat-value">{donations.length}</div><div className="stat-label">Donations Made</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><Package size={22} /></div>
            <div><div className="stat-value">{totalItems.toLocaleString()}</div><div className="stat-label">Total Items Donated</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow"><LayoutGrid size={22} /></div>
            <div><div className="stat-value">{uniqueCampaigns}</div><div className="stat-label">Campaigns Supported</div></div>
          </div>
        </div>

        {tab === 'campaigns' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--gray-800)' }}>Active Campaigns</h2>
            {loading ? <div className="loading"><div className="spinner" /></div> : (
              <div className="campaigns-grid">
                {campaigns.map(c => <CampaignCard key={c.id} campaign={c} onDonate={setDonateTarget} />)}
              </div>
            )}
          </>
        )}

        {tab === 'history' && (
          <>
            <h2 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--gray-800)' }}>Donation History</h2>
            {donations.length === 0 ? (
              <div className="empty-state"><Package size={40} /><p>No donations yet. Start by donating items to a campaign!</p></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {donations.map(d => (
                  <div className="card" key={d.id} style={{ transition: 'none' }}>
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{
                        width: 52, height: 52, borderRadius: 'var(--radius)',
                        background: 'var(--primary-light)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.6rem', flexShrink: 0,
                      }}>
                        {getItemIcon(d.item_name)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: 'var(--gray-900)', fontSize: '0.95rem' }}>
                          Donated {d.quantity}x {d.item_name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)', marginTop: 2 }}>
                          Campaign: {d.campaign_title}
                        </div>
                        {d.description && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: 2 }}>{d.description}</div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>
                          {d.quantity} {d.quantity === 1 ? 'item' : 'items'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 2 }}>
                          {new Date(d.donated_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
      {donateTarget && <DonateModal campaign={donateTarget} onClose={() => setDonateTarget(null)} onSuccess={handleSuccess} />}
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </div>
  );
}
