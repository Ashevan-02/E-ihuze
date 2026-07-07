import { useEffect, useMemo, useState } from 'react';
import { Wallet, TrendingUp, CalendarCheck, Calculator } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import PercentBar from '../../components/dashboard/PercentBar';
import EmptyState from '../../components/dashboard/EmptyState';
import { getBookings } from '../../api';
import './client-pages.css';

export default function ClientWallet() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getBookings(token).then(setBookings).catch(() => setBookings([])).finally(() => setLoading(false));
  }, []);

  const summary = useMemo(() => {
    const completed = bookings.filter(b => b.status === 'COMPLETED');
    const now = new Date();
    const thisYear = completed.filter(b => new Date(b.created_at).getFullYear() === now.getFullYear());

    const totalSpent = completed.reduce((sum, b) => sum + Number(b.total_price), 0);
    const thisYearSpent = thisYear.reduce((sum, b) => sum + Number(b.total_price), 0);
    const avgPerBooking = completed.length > 0 ? totalSpent / completed.length : 0;

    const byService = {};
    completed.forEach(b => {
      const name = b.service_detail?.name || 'Other';
      byService[name] = (byService[name] || 0) + Number(b.total_price);
    });
    const spendByService = Object.entries(byService)
      .map(([service, amount]) => ({ service, amount, percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 1000) / 10 : 0 }))
      .sort((a, b) => b.amount - a.amount);

    const transactions = completed
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return { totalSpent, thisYearSpent, completedCount: completed.length, avgPerBooking, spendByService, transactions };
  }, [bookings]);

  if (loading) return <div className="cpage-loading">Loading wallet…</div>;

  const columns = [
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
    { key: 'service', label: 'Service', render: r => r.service_detail?.name },
    { key: 'total_price', label: 'Amount', render: r => `RWF ${Number(r.total_price).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
  ];

  return (
    <div className="cpage">
      <div className="cstat-grid">
        <StatCard icon={Wallet} tint="green" value={`RWF ${summary.totalSpent.toLocaleString()}`} label="Total Spent" />
        <StatCard icon={TrendingUp} tint="blue" value={`RWF ${summary.thisYearSpent.toLocaleString()}`} label="This Year" />
        <StatCard icon={CalendarCheck} tint="orange" value={summary.completedCount} label="Completed Bookings" />
        <StatCard icon={Calculator} tint="purple" value={`RWF ${Math.round(summary.avgPerBooking).toLocaleString()}`} label="Average per Booking" />
      </div>

      <PanelCard title="Spend by Service">
        {summary.spendByService.length > 0 ? (
          <PercentBar items={summary.spendByService} />
        ) : (
          <EmptyState title="No completed bookings yet" />
        )}
      </PanelCard>

      <PanelCard title="Transaction History">
        <DataTable columns={columns} rows={summary.transactions} emptyMessage="No transactions yet" />
      </PanelCard>
    </div>
  );
}
