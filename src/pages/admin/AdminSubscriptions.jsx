import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminSubscriptions, createAdminSubscription } from '../../api';
import './admin-pages.css';

const emptyForm = { vendor: '', plan: 'FREE', status: 'ACTIVE', amount: '', start_date: '', end_date: '' };

export default function AdminSubscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getAdminSubscriptions(token).then(setSubs).catch(() => setSubs([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      await createAdminSubscription({ ...form, vendor: parseInt(form.vendor), amount: parseFloat(form.amount) }, token);
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.message || 'Failed to create subscription.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'vendor_name', label: 'Vendor' },
    { key: 'vendor_email', label: 'Email' },
    { key: 'plan', label: 'Plan' },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'start_date', label: 'Start' },
    { key: 'end_date', label: 'End' },
  ];

  return (
    <div className="apage">
      <div className="aform-actions">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={16} /> New Subscription
        </button>
      </div>

      {showForm && (
        <PanelCard title="Create Subscription">
          <form onSubmit={handleSubmit}>
            {error && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
            <div className="aform-grid">
              <div className="aform-group">
                <label>Vendor User ID</label>
                <input required type="number" value={form.vendor} onChange={e => setForm({ ...form, vendor: e.target.value })} placeholder="e.g. 6" />
              </div>
              <div className="aform-group">
                <label>Plan</label>
                <select value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })}>
                  <option value="FREE">Free</option>
                  <option value="BASIC">Basic</option>
                  <option value="PRO">Pro</option>
                  <option value="PREMIUM">Premium</option>
                </select>
              </div>
            </div>
            <div className="aform-grid">
              <div className="aform-group">
                <label>Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="ACTIVE">Active</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="aform-group">
                <label>Amount (RWF)</label>
                <input required type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
              </div>
            </div>
            <div className="aform-grid">
              <div className="aform-group">
                <label>Start Date</label>
                <input required type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <div className="aform-group">
                <label>End Date</label>
                <input required type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
              </div>
            </div>
            <div className="aform-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create'}</button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </PanelCard>
      )}

      <PanelCard title="Subscriptions">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={subs} emptyMessage="No subscriptions yet" />
        )}
      </PanelCard>
    </div>
  );
}
