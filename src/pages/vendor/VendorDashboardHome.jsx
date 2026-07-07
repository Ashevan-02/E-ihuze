import { useEffect, useState } from 'react';
import { CalendarCheck, Clock, Wallet } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import PanelCard from '../../components/dashboard/PanelCard';
import StatusPill from '../../components/dashboard/StatusPill';
import EmptyState from '../../components/dashboard/EmptyState';
import { getVendorDashboardSummary } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './vendor-pages.css';

export default function VendorDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorDashboardSummary(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="vpage-loading">Loading dashboard…</div>;
  if (!data) return <EmptyState title="Couldn't load dashboard" />;

  const { stats, upcoming_bookings, recent_reviews } = data;

  return (
    <div className="vpage">
      <div className="vstat-grid">
        <StatCard icon={CalendarCheck} tint="green" value={stats.total_bookings} label="Total Bookings" />
        <StatCard icon={Clock} tint="orange" value={stats.pending_bookings} label="Pending Bookings" />
        <StatCard icon={CalendarCheck} tint="blue" value={stats.this_month_bookings} label="This Month" />
        <StatCard icon={Wallet} tint="purple" value={`RWF ${Number(stats.total_earnings).toLocaleString()}`} label="Total Earnings" />
      </div>

      <div className="vgrid-2">
        <PanelCard title="Upcoming Bookings">
          {upcoming_bookings && upcoming_bookings.length > 0 ? (
            <table className="vtable">
              <thead>
                <tr><th>Client</th><th>Service</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {upcoming_bookings.map(b => (
                  <tr key={b.id}>
                    <td data-label="Client">{b.client_name}</td>
                    <td data-label="Service">{b.service_name}</td>
                    <td data-label="Date">{b.event_date}</td>
                    <td data-label="Status"><StatusPill status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No upcoming bookings" />
          )}
        </PanelCard>

        <PanelCard title="Recent Reviews">
          {recent_reviews && recent_reviews.length > 0 ? (
            recent_reviews.map(r => (
              <div className="vlist-row" key={r.id}>
                <img className="vlist-thumb img-avatar" src={getAvatarUrl(r.client_name || r.id)} alt="" />
                <div className="vlist-body">
                  <div className="vlist-name">{r.rating}★ — {r.client_name || 'Client'}</div>
                  <div className="vlist-sub">{r.comment}</div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No reviews yet" />
          )}
        </PanelCard>
      </div>
    </div>
  );
}
