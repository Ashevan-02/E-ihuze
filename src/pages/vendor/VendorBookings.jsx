import { useEffect, useState } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import StatusPill from '../../components/dashboard/StatusPill';
import EmptyState from '../../components/dashboard/EmptyState';
import { getVendorBookings, confirmBooking, completeBooking } from '../../api';
import './vendor-pages.css';

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function VendorBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getVendorBookings(token).then(setBookings).catch(() => setBookings([])).finally(() => setLoading(false));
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

  if (loading) return <div className="vpage-loading">Loading bookings…</div>;

  const filtered = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div className="vpage">
      <PanelCard
        title="All Bookings"
        action={
          <select className="vfilter-select" value={filter} onChange={e => setFilter(e.target.value)}>
            {FILTERS.map(f => <option key={f} value={f}>{f.charAt(0) + f.slice(1).toLowerCase()}</option>)}
          </select>
        }
      >
        {filtered.length > 0 ? (
          <table className="vtable">
            <thead>
              <tr><th>Client</th><th>Service</th><th>Event Date</th><th>Location</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id}>
                  <td data-label="Client">{b.client_name}</td>
                  <td data-label="Service">{b.service_name}</td>
                  <td data-label="Event Date">{b.event_date}</td>
                  <td data-label="Location">{b.event_location || '—'}</td>
                  <td data-label="Amount">RWF {Number(b.total_price).toLocaleString()}</td>
                  <td data-label="Status"><StatusPill status={b.status} /></td>
                  <td data-label="Actions">
                    {b.status === 'PENDING' && (
                      <button className="vtable-action" disabled={busyId === b.id} onClick={() => act(confirmBooking, b.id)}>
                        <Check size={14} /> Confirm
                      </button>
                    )}
                    {b.status === 'CONFIRMED' && (
                      <button className="vtable-action" disabled={busyId === b.id} onClick={() => act(completeBooking, b.id)}>
                        <CheckCheck size={14} /> Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No bookings in this filter" />
        )}
      </PanelCard>
    </div>
  );
}
