import { useEffect, useMemo, useState } from 'react';
import { Eye, MessageCircle, CalendarCheck, Wallet, Star } from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import PanelCard from '../../components/dashboard/PanelCard';
import EmptyState from '../../components/dashboard/EmptyState';
import { getVendorAnalytics } from '../../api';
import { getChartColors } from '../../utils/chartColors';
import { getPortfolioImages } from '../../utils/stockImages';
import './vendor-pages.css';

export default function VendorAnalytics({ dark }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const colors = useMemo(() => getChartColors(), [dark]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorAnalytics(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="vpage-loading">Loading analytics…</div>;
  if (!data) return <EmptyState title="Couldn't load analytics" />;

  const { summary, chart_data, geographic_performance, top_services } = data;

  return (
    <div className="vpage">
      <div className="vstat-grid">
        <StatCard icon={Eye} tint="blue" value={summary.total_views.toLocaleString()} label="Total Views" />
        <StatCard icon={MessageCircle} tint="orange" value={summary.total_inquiries.toLocaleString()} label="Total Inquiries" />
        <StatCard icon={CalendarCheck} tint="green" value={summary.total_bookings.toLocaleString()} label="Total Bookings" />
        <StatCard icon={Wallet} tint="purple" value={`RWF ${Number(summary.total_earnings).toLocaleString()}`} label="Total Earnings" />
      </div>

      <div className="vgrid-2">
        <ChartCard title="Performance Overview">
          {chart_data && chart_data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart_data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: colors.text3 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: colors.text3 }} />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke={colors.green} strokeWidth={2} dot={false} name="Views" />
                <Line type="monotone" dataKey="inquiries" stroke={colors.orange} strokeWidth={2} dot={false} name="Inquiries" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No performance data yet" />
          )}
        </ChartCard>

        <PanelCard title="Top Services">
          {top_services && top_services.length > 0 ? (
            top_services.map(s => (
              <div className="vlist-row" key={s.id}>
                <img className="vlist-thumb img-thumb" src={getPortfolioImages(s.name || s.id, 1)[0]} alt="" />
                <div className="vlist-body">
                  <div className="vlist-name">{s.name}</div>
                  <div className="vlist-sub">RWF {Number(s.price).toLocaleString()} — {s.booking_count} bookings</div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No services yet" />
          )}
        </PanelCard>
      </div>

      <div className="vgrid-2">
        <PanelCard title="Geographic Performance">
          {geographic_performance && geographic_performance.length > 0 ? (
            <table className="vtable">
              <thead>
                <tr><th>City</th><th>Views</th><th>Inquiries</th></tr>
              </thead>
              <tbody>
                {geographic_performance.map((g, i) => (
                  <tr key={i}>
                    <td data-label="City">{g.city || '—'}</td>
                    <td data-label="Views">{g.views}</td>
                    <td data-label="Inquiries">{g.inquiries}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No geographic data yet" />
          )}
        </PanelCard>

        <div className="vside-stack">
          <PanelCard>
            <div className="vbig-metric">
              <div className="vbig-metric-value">{summary.booking_rate}%</div>
              <div className="vbig-metric-label">Booking Rate</div>
            </div>
          </PanelCard>
          <PanelCard>
            <div className="vbig-metric">
              <div className="vbig-metric-value">{summary.average_rating}</div>
              <div className="vbig-metric-label">Review Rating</div>
              <div className="vstars-row">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} fill={i < Math.round(summary.average_rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
            </div>
          </PanelCard>
        </div>
      </div>
    </div>
  );
}
