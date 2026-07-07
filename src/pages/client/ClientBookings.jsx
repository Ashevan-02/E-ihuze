import { useEffect, useState } from 'react';
import { Star, XCircle } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import StatusPill from '../../components/dashboard/StatusPill';
import { getBookings, cancelBooking, createReview } from '../../api';
import './client-pages.css';

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function ClientBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getBookings(token).then(setBookings).catch(() => setBookings([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    const token = localStorage.getItem('access_token');
    setBusyId(id);
    try {
      await cancelBooking(id, token);
      load();
    } finally {
      setBusyId(null);
    }
  };

  const openReview = (booking) => {
    setReviewing(booking);
    setRating(5);
    setComment('');
    setReviewError('');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      await createReview({ service: reviewing.service, rating, comment }, token);
      setReviewing(null);
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="cpage-loading">Loading bookings…</div>;

  const filtered = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter);

  const columns = [
    { key: 'service', label: 'Service', render: r => r.service_detail?.name },
    { key: 'vendor', label: 'Vendor', render: r => r.service_detail?.vendor_name },
    { key: 'event_date', label: 'Event Date' },
    { key: 'event_location', label: 'Location', render: r => r.event_location || '—' },
    { key: 'total_price', label: 'Amount', render: r => `RWF ${Number(r.total_price).toLocaleString()}` },
    { key: 'status', label: 'Status', render: r => <StatusPill status={r.status} /> },
    {
      key: 'actions', label: 'Actions', render: r => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {(r.status === 'PENDING' || r.status === 'CONFIRMED') && (
            <button className="ctable-action" style={{ background: '#EF4444' }} disabled={busyId === r.id} onClick={() => handleCancel(r.id)}>
              <XCircle size={13} /> Cancel
            </button>
          )}
          {r.status === 'COMPLETED' && (
            <button className="ctable-action" onClick={() => openReview(r)}>
              <Star size={13} /> Leave a Review
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="cpage">
      <PanelCard
        title="My Bookings"
        action={
          <select className="cfilter-select" value={filter} onChange={e => setFilter(e.target.value)}>
            {FILTERS.map(f => <option key={f} value={f}>{f.charAt(0) + f.slice(1).toLowerCase()}</option>)}
          </select>
        }
      >
        <DataTable columns={columns} rows={filtered} emptyMessage="No bookings in this filter" />
      </PanelCard>

      {reviewing && (
        <div className="cmodal-backdrop" onClick={() => setReviewing(null)}>
          <div className="cmodal-card" onClick={e => e.stopPropagation()}>
            <h3>Review {reviewing.service_detail?.name}</h3>
            <form onSubmit={submitReview}>
              {reviewError && <p style={{ color: '#EF4444', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{reviewError}</p>}
              <div className="cstar-picker">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button type="button" key={i} onClick={() => setRating(i + 1)}>
                    <Star size={22} fill={i < rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
              <div className="cform-group">
                <label>Comment</label>
                <textarea rows={4} value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your experience..." />
              </div>
              <div className="cform-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Review'}</button>
                <button className="btn btn-outline" type="button" onClick={() => setReviewing(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
