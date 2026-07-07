import { useEffect, useState } from 'react';
import { Users, UserCheck, Briefcase, CalendarCheck, Wallet, Star, ShieldAlert } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import PanelCard from '../../components/dashboard/PanelCard';
import { getAdminReports } from '../../api';
import './admin-pages.css';

export default function AdminReports() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setLoading(true);
    getAdminReports(token, { start, end }).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, [start, end]);

  return (
    <div className="apage">
      <PanelCard
        title="Reports & Analytics"
        action={
          <div className="adate-range">
            <input type="date" value={start} onChange={e => setStart(e.target.value)} />
            <span>to</span>
            <input type="date" value={end} onChange={e => setEnd(e.target.value)} />
          </div>
        }
      >
        {loading ? <div className="apage-loading">Loading…</div> : !data ? null : (
          <div className="astat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <StatCard icon={Users} tint="blue" value={data.total_users} label="Total Users" />
            <StatCard icon={UserCheck} tint="green" value={data.total_vendors} label="Total Vendors" />
            <StatCard icon={Briefcase} tint="orange" value={data.total_services} label="Total Services" />
            <StatCard icon={CalendarCheck} tint="purple" value={data.total_bookings} label="Total Bookings" />
            <StatCard icon={Wallet} tint="green" value={`RWF ${Number(data.total_earnings).toLocaleString()}`} label="Total Earnings" />
            <StatCard icon={Star} tint="blue" value={data.total_reviews} label="Total Reviews" />
            <StatCard icon={ShieldAlert} tint="orange" value={data.total_disputes} label="Total Disputes" />
            <StatCard icon={ShieldAlert} tint="purple" value={data.open_disputes} label="Open Disputes" />
          </div>
        )}
      </PanelCard>
    </div>
  );
}
