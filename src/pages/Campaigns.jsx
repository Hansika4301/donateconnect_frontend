import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/axios';
import CampaignCard from '../components/CampaignCard';
import DonateModal from '../components/DonateModal';
import { useAuth } from '../context/AuthContext';

export default function Campaigns() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [donateTarget, setDonateTarget] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get('/campaigns').then(r => { setCampaigns(r.data); setFiltered(r.data); setLoading(false); });
  }, []);

  useEffect(() => {
    setFiltered(campaigns.filter(c =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
    ));
  }, [search, campaigns]);

  const handleDonate = (campaign) => {
    if (!user) return navigate('/login');
    if (user.role !== 'donor') return alert('Only donors can donate.');
    setDonateTarget(campaign);
  };

  const handleSuccess = () => {
    setDonateTarget(null);
    setToast('Donation successful! 🎉');
    setTimeout(() => setToast(''), 3500);
    api.get('/campaigns').then(r => { setCampaigns(r.data); setFiltered(r.data); });
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: 8 }}>All Campaigns</h1>
          <p style={{ color: 'var(--gray-500)' }}>Browse and support verified donation campaigns.</p>
        </div>
        <div style={{ position: 'relative', maxWidth: 400, marginBottom: 32 }}>
          <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input className="form-control" style={{ paddingLeft: 42 }} placeholder="Search campaigns..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><p>No campaigns found.</p></div>
        ) : (
          <div className="campaigns-grid">
            {filtered.map(c => <CampaignCard key={c.id} campaign={c} onDonate={handleDonate} />)}
          </div>
        )}
      </div>
      {donateTarget && <DonateModal campaign={donateTarget} onClose={() => setDonateTarget(null)} onSuccess={handleSuccess} />}
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </div>
  );
}
