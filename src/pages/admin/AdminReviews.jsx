import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import DataTable from '../../components/dashboard/DataTable';
import { getAdminReviews, deleteAdminReview } from '../../api';
import './admin-pages.css';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getAdminReviews(token).then(setReviews).catch(() => setReviews([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return;
    const token = localStorage.getItem('access_token');
    await deleteAdminReview(id, token);
    load();
  };

  const columns = [
    { key: 'client', label: 'Client' },
    { key: 'service', label: 'Service' },
    {
      key: 'rating', label: 'Rating', render: r => (
        <span style={{ display: 'flex', gap: '2px', color: '#F59E0B' }}>
          {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} />)}
        </span>
      ),
    },
    { key: 'comment', label: 'Comment' },
    { key: 'created_at', label: 'Date', render: r => new Date(r.created_at).toLocaleDateString() },
    {
      key: 'actions', label: 'Actions', render: r => (
        <button className="atable-action" style={{ background: '#EF4444' }} onClick={() => handleDelete(r.id)}>Delete</button>
      ),
    },
  ];

  return (
    <div className="apage">
      <PanelCard title="Reviews & Ratings">
        {loading ? <div className="apage-loading">Loading…</div> : (
          <DataTable columns={columns} rows={reviews} emptyMessage="No reviews found" />
        )}
      </PanelCard>
    </div>
  );
}
