import { useEffect, useState } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminCoupons, createAdminCoupon, deleteAdminCoupon } from '../../api';
import './admin-pages.css';

const emptyForm = { code: '', description: '', discount_type: 'PERCENTAGE', discount_value: '', max_usage: '', valid_from: '', valid_until: '' };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getAdminCoupons(token).then(setCoupons).catch(() => setCoupons([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      await createAdminCoupon({
        ...form,
        discount_value: parseFloat(form.discount_value),
        max_usage: form.max_usage ? parseInt(form.max_usage) : null,
      }, token);
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.message || 'Failed to create coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    const token = localStorage.getItem('access_token');
    await deleteAdminCoupon(id, token);
    load();
  };

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'description', label: 'Description' },
    { key: 'discount_value', label: 'Discount', render: r => r.discount_type === 'PERCENTAGE' ? `${r.discount_value}%` : `RWF ${Number(r.discount_value).toLocaleString()}` },
    { key: 'usage_count', label: 'Used', render: r => `${r.usage_count}${r.max_usage ? ` / ${r.max_usage}` : ''}` },
    { key: 'is_active', label: 'Status', render: r => <StatusPill status={r.is_active ? 'active' : 'suspended'} /> },
    { key: 'valid_until', label: 'Valid Until' },
    {
      key: 'actions', label: 'Actions', render: r => (
        <button className="aicon-btn-sm aicon-danger" onClick={() => handleDelete(r.id)}><Trash2 size={14} /></button>
      ),
    },
  ];

  return (
    <div className="apage">
      <div className="aform-actions">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={16} /> New Coupon
        </button>
      </div>

      {showForm && (
        <PanelCard title="Create Coupon">
          <form onSubmit={handleSubmit}>
            {error && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
            <div className="aform-grid">
              <div className="aform-group">
                <label>Code</label>
                <input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. WEDDING2026" />
              </div>
              <div className="aform-group">
                <label>Discount Type</label>
                <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}>
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FIXED">Fixed Amount</option>
                </select>
              </div>
            </div>
            <div className="aform-group">
              <label>Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="aform-grid">
              <div className="aform-group">
                <label>Discount Value</label>
                <input required type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} />
              </div>
              <div className="aform-group">
                <label>Max Usage (optional)</label>
                <input type="number" value={form.max_usage} onChange={e => setForm({ ...form, max_usage: e.target.value })} />
              </div>
            </div>
            <div className="aform-grid">
              <div className="aform-group">
                <label>Valid From</label>
                <input required type="date" value={form.valid_from} onChange={e => setForm({ ...form, valid_from: e.target.value })} />
              </div>
              <div className="aform-group">
                <label>Valid Until</label>
                <input required type="date" value={form.valid_until} onChange={e => setForm({ ...form, valid_until: e.target.value })} />
              </div>
            </div>
            <div className="aform-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create'}</button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </PanelCard>
      )}

      <PanelCard title="Coupons & Promotions">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={coupons} emptyMessage="No coupons yet" />
        )}
      </PanelCard>
    </div>
  );
}
