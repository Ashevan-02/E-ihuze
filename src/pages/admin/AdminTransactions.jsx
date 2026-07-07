import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminTransactions } from '../../api';
import './admin-pages.css';

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getAdminTransactions(token).then(setTransactions).catch(() => setTransactions([])).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'id', label: 'Transaction ID' },
    { key: 'type', label: 'Type' },
    { key: 'vendor', label: 'Vendor' },
    { key: 'service', label: 'Service', render: r => r.service || '—' },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'payment_method', label: 'Method', render: r => r.payment_method || '—' },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'date', label: 'Date' },
  ];

  return (
    <div className="apage">
      <PanelCard title="Transactions">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={transactions} emptyMessage="No transactions found" />
        )}
      </PanelCard>
    </div>
  );
}
