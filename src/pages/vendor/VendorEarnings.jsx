import { useEffect, useMemo, useState } from 'react';
import { Wallet, TrendingUp, PiggyBank, Calculator } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import PercentBar from '../../components/dashboard/PercentBar';
import EmptyState from '../../components/dashboard/EmptyState';
import { getVendorEarnings } from '../../api';
import { getChartColors } from '../../utils/chartColors';
import './vendor-pages.css';

export default function VendorEarnings({ dark }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const colors = useMemo(() => getChartColors(), [dark]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorEarnings(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="vpage-loading">Loading earnings…</div>;
  if (!data) return <EmptyState title="Couldn't load earnings" />;

  const { summary, chart_data, earnings_by_service, recent_transactions } = data;

  const columns = [
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
    { key: 'service_name', label: 'Service' },
    { key: 'booking_id', label: 'Booking ID', render: r => `#BK${String(r.booking_id).padStart(5, '0')}` },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
  ];

  return (
    <div className="vpage">
      <div className="vstat-grid">
        <StatCard icon={Wallet} tint="blue" value={`RWF ${Number(summary.this_month).toLocaleString()}`} label="This Month" />
        <StatCard icon={TrendingUp} tint="green" value={`RWF ${Number(summary.this_year).toLocaleString()}`} label="This Year" />
        <StatCard icon={PiggyBank} tint="purple" value={`RWF ${Number(summary.all_time).toLocaleString()}`} label="Total Earnings" />
        <StatCard icon={Calculator} tint="orange" value={`RWF ${Number(summary.average_per_booking).toLocaleString()}`} label="Average per Booking" />
      </div>

      <div className="vgrid-2">
        <ChartCard title="Earnings Overview">
          {chart_data && chart_data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart_data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="earningsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.green} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={colors.green} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: colors.text3 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: colors.text3 }} />
                <Tooltip />
                <Area type="monotone" dataKey="amount" stroke={colors.green} strokeWidth={2} fill="url(#earningsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No earnings this month yet" />
          )}
        </ChartCard>

        <PanelCard title="Earnings by Service">
          {earnings_by_service && earnings_by_service.length > 0 ? (
            <PercentBar items={earnings_by_service} />
          ) : (
            <EmptyState title="No earnings yet" />
          )}
        </PanelCard>
      </div>

      <PanelCard title="Recent Transactions">
        <DataTable columns={columns} rows={recent_transactions} emptyMessage="No transactions yet" />
      </PanelCard>
    </div>
  );
}
