import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import EmptyState from '../../components/dashboard/EmptyState';
import { getVendorReviews } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './vendor-pages.css';

export default function VendorReviews() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    getVendorReviews(token).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="vpage-loading">Loading reviews…</div>;
  if (!data) return <EmptyState title="Couldn't load reviews" />;

  const { average_rating, total_reviews, rating_histogram, results } = data;

  return (
    <div className="vpage">
      <div className="vgrid-2-reverse">
        <PanelCard>
          <div className="vbig-metric">
            <div className="vbig-metric-value">{average_rating}</div>
            <div className="vstars-row">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} fill={i < Math.round(average_rating) ? 'currentColor' : 'none'} />
              ))}
            </div>
            <div className="vbig-metric-label">{total_reviews} reviews</div>
          </div>
          <div className="vrating-histogram">
            {[5, 4, 3, 2, 1].map(star => {
              const count = rating_histogram[String(star)] || 0;
              const pct = total_reviews > 0 ? (count / total_reviews) * 100 : 0;
              return (
                <div className="vhist-row" key={star}>
                  <span>{star}★</span>
                  <div className="vpercent-track"><div className="vpercent-fill" style={{ width: `${pct}%`, background: '#F59E0B' }} /></div>
                  <span className="vhist-count">{count}</span>
                </div>
              );
            })}
          </div>
        </PanelCard>

        <PanelCard title="Client Reviews">
          {results && results.length > 0 ? (
            results.map(r => (
              <div className="vreview-card" key={r.id}>
                <img className="vavatar-circle img-avatar" src={getAvatarUrl(r.client_name || r.id)} alt="" />
                <div className="vreview-body">
                  <div className="vreview-top">
                    <span className="vlist-name">{r.client_name}</span>
                    <span className="vlist-sub">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="vstars-row" style={{ justifyContent: 'flex-start', margin: '0.2rem 0' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} />
                    ))}
                  </div>
                  <p className="vreview-comment">{r.comment}</p>
                  <span className="vlist-sub">for {r.service_name}</span>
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
