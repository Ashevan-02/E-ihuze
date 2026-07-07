import { useEffect, useState } from 'react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getAdminBookings } from '../../api';
import './admin-pages.css';

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setLoading(true);
    getAdminBookings(token, status).then(setBookings).catch(() => setBookings([])).finally(() => setLoading(false));
  }, [status]);

  const columns = [
    { key: 'client', label: 'Client' },
    { key: 'service', label: 'Service' },
    { key: 'freelancer', label: 'Freelancer' },
    { key: 'amount', label: 'Amount', render: r => `RWF ${Number(r.amount).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    { key: 'event_date', label: 'Event Date' },
  ];

  return (
    <div className="apage">
      <PanelCard
        title="All Bookings"
        action={
          <select className="afilter-select" value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
          </select>
        }
      >
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={bookings} emptyMessage="No bookings found" />
        )}
      </PanelCard>
    </div>
  );
}
