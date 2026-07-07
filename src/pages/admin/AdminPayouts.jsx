import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminPayouts, approvePayout, rejectPayout } from '../../api';
import './admin-pages.css';

export default function AdminPayouts() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getAdminPayouts(token).then(setPayouts).catch(() => setPayouts([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const act = async (fn, id) => {
    const token = localStorage.getItem('access_token');
    setBusyId(id);
    try {
      await fn(id, token);
      load();
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    { key: 'vendor', label: 'Vendor' },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'payment_method', label: 'Method' },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
    {
      key: 'actions', label: 'Actions', render: r => (
        r.status === 'PENDING' ? (
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button className="atable-action" disabled={busyId === r.id} onClick={() => act(approvePayout, r.id)}>Approve</button>
            <button className="atable-action" style={{ background: '#EF4444' }} disabled={busyId === r.id} onClick={() => act(rejectPayout, r.id)}>Reject</button>
          </div>
        ) : null
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard title="Payouts">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={payouts} emptyMessage="No payouts found" />
        )}
      </PanelCard>
    </div>
  );
}
