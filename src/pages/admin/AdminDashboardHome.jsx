import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserCheck, CalendarCheck, Wallet, Banknote, TrendingUp,
  UserPlus, ShieldCheck, Briefcase, BarChart2, Settings, PlusCircle,
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import PercentBar from '../../components/dashboard/PercentBar';
import EmptyState from '../../components/dashboard/EmptyState';
import { getAdminDashboard } from '../../api';
import { getChartColors } from '../../utils/chartColors';
import './admin-pages.css';

const DONUT_COLORS = ['#00873e', '#F97316', '#3B82F6', '#EF4444', '#8B5CF6'];

const QUICK_ACTIONS = [
  { label: 'Add Vendor', icon: PlusCircle, to: '/admin/add-vendor' },
  { label: 'Manage Categories', icon: Briefcase, to: '/admin/services' },
  { label: 'Approve Freelancers', icon: UserCheck, to: '/admin/freelancers' },
  { label: 'Manage Services', icon: Briefcase, to: '/admin/services' },
  { label: 'View Reports', icon: BarChart2, to: '/admin/reports' },
  { label: 'System Settings', icon: Settings, to: '/admin/settings' },
];

function Donut({ data, colors = DONUT_COLORS }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{ width: 120, height: 120, flexShrink: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={35} outerRadius={55} paddingAngle={2}>
              {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="adonut-legend">
        {data.map((d, i) => (
          <div className="adonut-legend-row" key={d.name}>
            <span className="adonut-dot" style={{ background: colors[i % colors.length] }} />
            <span>{d.name}</span>
            <span className="adonut-legend-value">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardHome({ dark }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const colors = useMemo(() => getChartColors(), [dark]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getAdminDashboard(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="apage-loading">Loading dashboard…</div>;
  if (!data) return <EmptyState title="Couldn't load dashboard" />;

  const {
    top_stats, platform_overview_chart, bookings_by_status, earnings_overview_chart,
    live_overview, recent_bookings, top_performing_services, user_growth_chart,
    users_by_role, revenue_breakdown, disputes_overview, recent_system_activity,
  } = data;

  const bookingStatusDonut = [
    { name: 'Completed', value: bookings_by_status.completed },
    { name: 'Pending', value: bookings_by_status.pending },
    { name: 'In Progress', value: bookings_by_status.in_progress },
    { name: 'Cancelled', value: bookings_by_status.cancelled },
  ];

  const usersByRoleDonut = [
    { name: 'Clients', value: users_by_role.clients },
    { name: 'Freelancers', value: users_by_role.freelancers },
    { name: 'Admins', value: users_by_role.admins },
  ];

  const revenuePercent = revenue_breakdown.map(r => ({ service: r.label, percentage: r.percentage }));

  const bookingColumns = [
    { key: 'client', label: 'Client' },
    { key: 'service', label: 'Service' },
    { key: 'freelancer', label: 'Freelancer' },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'date', label: 'Date' },
  ];

  const topServiceColumns = [
    { key: 'name', label: 'Service' },
    { key: 'bookings', label: 'Bookings' },
    { key: 'earnings', label: 'Earnings', render: r => `RWF ${Number(r.earnings).toLocaleString()}` },
  ];

  return (
    <div className="apage">
      <div className="astat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatCard icon={Users} tint="blue" value={top_stats.total_users.toLocaleString()} label="Total Users" delta={`+${top_stats.users_this_week_growth} this week`} />
        <StatCard icon={UserCheck} tint="green" value={top_stats.active_freelancers.toLocaleString()} label="Active Freelancers" delta={`+${top_stats.freelancers_this_week_growth} this week`} />
        <StatCard icon={CalendarCheck} tint="orange" value={top_stats.total_bookings.toLocaleString()} label="Total Bookings" delta={`+${top_stats.bookings_this_week_growth} this week`} />
        <StatCard icon={Wallet} tint="purple" value={`RWF ${Number(top_stats.total_earnings).toLocaleString()}`} label="Total Earnings" delta={`+RWF ${Number(top_stats.earnings_this_week_growth).toLocaleString()} this week`} />
        <StatCard icon={Banknote} tint="blue" value={`RWF ${Number(top_stats.total_payouts).toLocaleString()}`} label="Total Payouts" />
        <StatCard icon={TrendingUp} tint="green" value={`RWF ${Number(top_stats.platform_revenue).toLocaleString()}`} label="Platform Revenue" />
      </div>

      <div className="agrid-2">
        <ChartCard title="Platform Overview">
          {platform_overview_chart?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={platform_overview_chart} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: colors.text3 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: colors.text3 }} />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke={colors.green} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="bookings" stroke={colors.orange} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="earnings" stroke={colors.statPurple} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState title="No data yet" />}
        </ChartCard>

        <PanelCard title="Bookings by Status">
          <Donut data={bookingStatusDonut} />
        </PanelCard>
      </div>

      <div className="agrid-2">
        <ChartCard title="Earnings Overview">
          {earnings_overview_chart?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earnings_overview_chart} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminEarningsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.green} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={colors.green} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: colors.text3 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: colors.text3 }} />
                <Tooltip />
                <Area type="monotone" dataKey="amount" stroke={colors.green} strokeWidth={2} fill="url(#adminEarningsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyState title="No earnings yet" />}
        </ChartCard>

        <PanelCard title="Revenue Breakdown">
          <PercentBar items={revenuePercent} />
        </PanelCard>
      </div>

      <div className="agrid-2-reverse">
        <PanelCard title="Live Overview">
          <div className="alive-row"><span><span className="alive-dot" />Active Users</span><strong>{live_overview.active_users}</strong></div>
          <div className="alive-row"><span><span className="alive-dot" />Active Freelancers</span><strong>{live_overview.active_freelancers}</strong></div>
          <div className="alive-row"><span><span className="alive-dot" />Active Bookings</span><strong>{live_overview.active_bookings}</strong></div>
          <div className="alive-row"><span><span className="alive-dot" />New Signups Today</span><strong>{live_overview.new_signups_today}</strong></div>
          <div className="alive-row"><span><span className="alive-dot" />Unresponded Messages</span><strong>{live_overview.unresponded_messages}</strong></div>
        </PanelCard>

        <PanelCard title="Admin Quick Actions">
          <div className="aquick-actions-grid">
            {QUICK_ACTIONS.map(a => (
              <button key={a.label} className="aquick-action-btn" onClick={() => navigate(a.to)}>
                <span className="aquick-action-icon"><a.icon size={18} /></span>
                {a.label}
              </button>
            ))}
          </div>
        </PanelCard>
      </div>

      <div className="agrid-2">
        <PanelCard title="Recent Bookings">
          <DataTable columns={bookingColumns} rows={recent_bookings} emptyMessage="No bookings yet" />
        </PanelCard>
        <PanelCard title="Top Performing Services">
          <DataTable columns={topServiceColumns} rows={top_performing_services} emptyMessage="No services yet" />
        </PanelCard>
      </div>

      <div className="agrid-2">
        <ChartCard title="User Growth">
          {user_growth_chart?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={user_growth_chart} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: colors.text3 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: colors.text3 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke={colors.green} strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState title="No growth data yet" />}
        </ChartCard>

        <PanelCard title="Users by Role">
          <Donut data={usersByRoleDonut} />
        </PanelCard>
      </div>

      <div className="agrid-2">
        <PanelCard title="Disputes Overview">
          <div className="astat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <StatCard icon={ShieldCheck} tint="blue" value={disputes_overview.total} label="Total" />
            <StatCard icon={ShieldCheck} tint="orange" value={disputes_overview.open} label="Open" />
            <StatCard icon={ShieldCheck} tint="purple" value={disputes_overview.in_review} label="In Review" />
            <StatCard icon={ShieldCheck} tint="green" value={disputes_overview.resolved} label="Resolved" />
          </div>
        </PanelCard>

        <PanelCard title="Recent System Activity">
          {recent_system_activity?.length > 0 ? recent_system_activity.map(a => (
            <div className="alist-row-generic" key={a.id}>
              <div className="aavatar-circle" style={{ background: 'var(--stat-blue-bg)', color: 'var(--stat-blue-fg)' }}>
                <UserPlus size={14} />
              </div>
              <div>
                <div className="alist-name">{a.title}</div>
                <div className="alist-sub">{a.description}</div>
              </div>
              <span className="alist-time">{new Date(a.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )) : <EmptyState title="No recent activity" />}
        </PanelCard>
      </div>
    </div>
  );
}
