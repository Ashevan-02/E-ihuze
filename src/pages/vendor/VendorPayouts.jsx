import { useEffect, useState } from 'react';
import { Wallet, Banknote, Clock3 } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getVendorWithdrawals, requestWithdrawal } from '../../api';
import './vendor-pages.css';

export default function VendorPayouts() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('MTN Mobile Money');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getVendorWithdrawals(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      await requestWithdrawal({ amount, payment_method: method, payment_details: details }, token);
      setShowForm(false);
      setAmount('');
      setDetails('');
      load();
    } catch (err) {
      setError(err.message || 'Failed to request withdrawal');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="vpage-loading">Loading payouts…</div>;
  if (!data) return null;

  const columns = [
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'payment_method', label: 'Method' },
  ];

  return (
    <div className="vpage">
      <div className="vstat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatCard
          icon={Wallet}
          tint="green"
          value={`RWF ${Number(data.available_balance).toLocaleString()}`}
          label="Available Balance"
        />
        <StatCard icon={Banknote} tint="blue" value={`RWF ${Number(data.total_payouts_this_year).toLocaleString()}`} label="Total Payouts" />
        <StatCard
          icon={Clock3}
          tint="orange"
          value={`RWF ${Number(data.pending_amount).toLocaleString()}`}
          label="Pending Amount"
          delta={`${data.payout_count_this_year} Payouts`}
        />
      </div>

      <div className="vform-actions">
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>Withdraw Now</button>
      </div>

      {showForm && (
        <PanelCard title="Request a Withdrawal">
          <form onSubmit={handleSubmit}>
            {error && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
            <div className="vform-grid">
              <div className="vform-group">
                <label>Amount (RWF)</label>
                <input type="number" min="1" required value={amount} onChange={e => setAmount(e.target.value)} />
              </div>
              <div className="vform-group">
                <label>Payment Method</label>
                <select value={method} onChange={e => setMethod(e.target.value)}>
                  <option>MTN Mobile Money</option>
                  <option>Bank Transfer</option>
                </select>
              </div>
            </div>
            <div className="vform-group">
              <label>Payment Details</label>
              <input required value={details} onChange={e => setDetails(e.target.value)} placeholder="Phone number or bank account" />
            </div>
            <div className="vform-actions">
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
              <button className="btn btn-outline" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </PanelCard>
      )}

      <PanelCard title="Payout History">
        <DataTable columns={columns} rows={data.payout_history} emptyMessage="No payouts yet" />
      </PanelCard>
    </div>
  );
}
