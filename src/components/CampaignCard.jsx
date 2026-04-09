import { Package } from 'lucide-react';

export default function CampaignCard({ campaign, onDonate }) {
  const pct = campaign.goal_amount > 0
    ? Math.min(100, Math.round(((campaign.items_count || 0) / campaign.goal_amount) * 100))
    : 0;

  return (
    <div className="card campaign-card">
      <img
        className="card-img"
        src={campaign.image_url || 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600'}
        alt={campaign.title}
        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600'; }}
      />
      <div className="card-body">
        <div className="campaign-title">{campaign.title}</div>
        <p className="campaign-desc">{campaign.description}</p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="progress-labels">
          <span><strong>{Number(campaign.items_count || 0).toLocaleString()}</strong> items donated</span>
          <span>{pct}% of goal</span>
        </div>
        {onDonate && (
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={() => onDonate(campaign)}>
            <Package size={16} /> Donate Items
          </button>
        )}
      </div>
    </div>
  );
}
