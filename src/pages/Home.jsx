import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Heart, Users, Target, TrendingUp, ArrowRight, CheckCircle, Package, Truck } from 'lucide-react';
import api from '../api/axios';
import CampaignCard from '../components/CampaignCard';
import DonateModal from '../components/DonateModal';
import { useAuth } from '../context/AuthContext';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const MAP_PINS = [
  { lat: 40.7128, lng: -74.006, label: 'New York — 142 donations' },
  { lat: 34.0522, lng: -118.2437, label: 'Los Angeles — 98 donations' },
  { lat: 41.8781, lng: -87.6298, label: 'Chicago — 76 donations' },
  { lat: 29.7604, lng: -95.3698, label: 'Houston — 54 donations' },
  { lat: 51.5074, lng: -0.1278, label: 'London — 210 donations' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState({ donors: 0, campaigns: 0, raised: 0 });
  const [donateTarget, setDonateTarget] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get('/campaigns').then(r => setCampaigns(r.data.slice(0, 4)));
    api.get('/campaigns').then(r => setStats({ donors: 1240, campaigns: r.data.length }));
  }, []);

  const handleDonate = (campaign) => {
    if (!user) return navigate('/login');
    if (user.role !== 'donor') return alert('Only donors can donate.');
    setDonateTarget(campaign);
  };

  const handleDonateSuccess = () => {
    setDonateTarget(null);
    setToast('Thank you for your donation! 🎉');
    setTimeout(() => setToast(''), 3500);
    api.get('/campaigns').then(r => setCampaigns(r.data.slice(0, 4)));
  };

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-tag"><Heart size={14} fill="currentColor" /> Making a difference together</div>
            <h1>Connect. <span>Donate.</span><br />Change Lives.</h1>
            <p>DonationConnect bridges the gap between generous donors and communities in need — with full transparency, real-time tracking, and verified campaigns.</p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => document.getElementById('campaigns-section').scrollIntoView({ behavior: 'smooth' })}>
                <Heart size={18} /> Donate Now
              </button>
              <Link to="/signup" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.3)' }}>
                Request Help <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hero-stats">
              {[
                { value: `${stats.campaigns}+`, label: 'Active Campaigns' },
                { value: '1,240+', label: 'Donors Worldwide' },
                { value: '5,000+', label: 'Items Donated' },
              ].map(s => (
                <div key={s.label}>
                  <div className="hero-stat-value">{s.value}</div>
                  <div className="hero-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Campaigns */}
      <section className="section" id="campaigns-section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-title">Active Campaigns</div>
            <p className="section-subtitle">Every donation makes a real impact. Choose a cause you care about.</p>
          </div>
          <div className="campaigns-grid">
            {campaigns.map(c => <CampaignCard key={c.id} campaign={c} onDonate={handleDonate} />)}
          </div>
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link to="/campaigns" className="btn btn-secondary btn-lg">View All Campaigns <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-title">How It Works</div>
            <p className="section-subtitle">Simple, transparent, and effective.</p>
          </div>
          <div className="how-grid">
            {[
              { icon: <Users size={28} />, step: 'Step 1', title: 'Create an Account', desc: 'Sign up as a donor, recipient, or logistics partner in under a minute.' },
              { icon: <Target size={28} />, step: 'Step 2', title: 'Browse Campaigns', desc: 'Explore verified campaigns and causes that need your support.' },
              { icon: <Package size={28} />, step: 'Step 3', title: 'Donate Items', desc: 'Choose items to donate — food, clothing, medicine, supplies — and track where they go.' },
              { icon: <CheckCircle size={28} />, step: 'Step 4', title: 'Track Impact', desc: 'Follow real-time delivery updates and see the difference you made.' },
            ].map(h => (
              <div className="card how-card" key={h.step}>
                <div className="how-icon">{h.icon}</div>
                <div className="how-step">{h.step}</div>
                <div className="how-title">{h.title}</div>
                <p className="how-desc">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="section" style={{ background: 'var(--primary)', color: '#fff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 32, textAlign: 'center' }}>
            {[
              { icon: <Users size={32} />, value: '1,240+', label: 'Active Donors' },
              { icon: <Target size={32} />, value: `${stats.campaigns}`, label: 'Campaigns Running' },
              { icon: <TrendingUp size={32} />, value: '5,000+', label: 'Items Donated' },
              { icon: <Truck size={32} />, value: '320+', label: 'Deliveries Completed' },
              { icon: <Package size={32} />, value: '890+', label: 'Requests Fulfilled' },
            ].map(s => (
              <div key={s.label}>
                <div style={{ opacity: 0.8, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{s.value}</div>
                <div style={{ opacity: 0.75, fontSize: '0.875rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="section" style={{ background: '#fff' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-title">Donation Activity Map</div>
            <p className="section-subtitle">See where donations are making an impact around the world.</p>
          </div>
          <div className="map-container">
            <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
              {MAP_PINS.map((pin, i) => (
                <Marker key={i} position={[pin.lat, pin.lng]}>
                  <Popup>{pin.label}</Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ background: 'var(--gray-900)', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 16 }}>Ready to Make a Difference?</h2>
            <p style={{ color: '#94a3b8', marginBottom: 32, fontSize: '1.05rem' }}>Join thousands of donors and recipients building a better world together.</p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free</Link>
              <Link to="/campaigns" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.2)' }}>Browse Campaigns</Link>
            </div>
          </div>
        </div>
      </section>

      {donateTarget && <DonateModal campaign={donateTarget} onClose={() => setDonateTarget(null)} onSuccess={handleDonateSuccess} />}
      {toast && <div className="alert alert-success" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, boxShadow: 'var(--shadow-xl)' }}>{toast}</div>}
    </>
  );
}
