import { useState } from 'react';
import { X, Package } from 'lucide-react';
import api from '../api/axios';

const ITEM_SUGGESTIONS = ['Rice (kg)', 'Flour (kg)', 'Cooking Oil (L)', 'Blankets', 'Clothing', 'School Supplies', 'Medicine', 'Water Bottles', 'Canned Food', 'Baby Formula'];

export default function DonateModal({ campaign, onClose, onSuccess }) {
  const [form, setForm] = useState({ item_name: '', quantity: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDonate = async () => {
    if (!form.item_name.trim()) return setError('Item name is required');
    if (!form.quantity || Number(form.quantity) < 1) return setError('Enter a valid quantity');
    setLoading(true); setError('');
    try {
      await api.post('/donate-item', {
        campaign_id: campaign.id,
        item_name: form.item_name.trim(),
        quantity: Number(form.quantity),
        description: form.description.trim() || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Donation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Donate Items to "{campaign.title}"</span>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label className="form-label">Item Name</label>
          <input
            className="form-control"
            placeholder="e.g. Rice, Blankets, Medicine"
            value={form.item_name}
            onChange={e => setForm({ ...form, item_name: e.target.value })}
            list="item-suggestions"
          />
          <datalist id="item-suggestions">
            {ITEM_SUGGESTIONS.map(s => <option key={s} value={s} />)}
          </datalist>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {['Rice (kg)', 'Blankets', 'Clothing', 'Medicine', 'School Supplies'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${form.item_name === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setForm({ ...form, item_name: s })}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label className="form-label">Quantity</label>
          <input
            className="form-control"
            type="number"
            min="1"
            placeholder="e.g. 10"
            value={form.quantity}
            onChange={e => setForm({ ...form, quantity: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
          <textarea
            className="form-control"
            placeholder="Any additional details about the items..."
            rows={3}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleDonate} disabled={loading}>
          <Package size={16} />
          {loading ? 'Submitting...' : `Donate ${form.quantity ? `${form.quantity}x ` : ''}${form.item_name || 'Items'}`}
        </button>
      </div>
    </div>
  );
}
