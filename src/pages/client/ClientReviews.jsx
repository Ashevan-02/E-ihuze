import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import EmptyState from '../../components/dashboard/EmptyState';
import { getMyReviews } from '../../api';
import { getPortfolioImages } from '../../utils/stockImages';
import './client-pages.css';

export default function ClientReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getMyReviews(token).then(setReviews).catch(() => setReviews([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="cpage-loading">Loading reviews…</div>;

  return (
    <div className="cpage">
      <PanelCard title="My Reviews">
        {reviews.length > 0 ? (
          reviews.map(r => (
            <div className="creview-card" key={r.id}>
              <img className="creview-thumb img-thumb" src={getPortfolioImages(r.service_name || r.service_id, 1)[0]} alt="" />
              <div className="creview-body">
                <div className="creview-top">
                  <span className="clist-name">{r.service_name}</span>
                  <span className="clist-sub">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <div className="cstars-row" style={{ justifyContent: 'flex-start', margin: '0.2rem 0' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className="creview-comment">{r.comment}</p>
              </div>
            </div>
          ))
        ) : (
          <EmptyState icon={Star} title="No reviews yet" subtitle="Reviews you leave for completed bookings will appear here." />
        )}
      </PanelCard>
    </div>
  );
}
