import { useEffect, useState } from 'react';
import { Wallet } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import { getAdminEarningsList } from '../../api';
import './admin-pages.css';

export default function AdminEarnings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getAdminEarningsList(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="apage-loading">Loading earnings…</div>;
  if (!data) return null;

  const columns = [
    { key: 'vendor', label: 'Vendor' },
    { key: 'service', label: 'Service' },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
  ];

  return (
    <div className="apage">
      <div className="astat-grid" style={{ gridTemplateColumns: '1fr' }}>
        <StatCard icon={Wallet} tint="green" value={`RWF ${Number(data.total_earnings).toLocaleString()}`} label="Total Platform Earnings" />
      </div>
      <PanelCard title="All Earnings">
        <DataTable columns={columns} rows={data.earnings} emptyMessage="No earnings yet" />
      </PanelCard>
    </div>
  );
}
