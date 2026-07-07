import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import EmptyState from '../../components/dashboard/EmptyState';
import { getFavoritesList, removeFavorite } from '../../api';
import { getCategoryImage } from '../../utils/stockImages';
import './client-pages.css';

export default function ClientFavorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const token = localStorage.getItem('access_token');
    getFavoritesList(token).then(setFavorites).catch(() => setFavorites([])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleRemove = async (id) => {
    const token = localStorage.getItem('access_token');
    await removeFavorite(id, token);
    load();
  };

  if (loading) return <div className="cpage-loading">Loading favorites…</div>;

  return (
    <div className="cpage">
      {favorites.length === 0 ? (
        <EmptyState icon={Heart} title="No favorites yet" subtitle="Save services you like to find them here later." />
      ) : (
        <div className="cfree-grid">
          {favorites.map(f => {
            const s = f.service_detail;
            return (
              <div className="cfree-card" key={f.id}>
                <div className="cfree-photo">
                  <img className="img-thumb" src={s?.cover_image || getCategoryImage(s?.category)} alt={s?.name} />
                  <button className="cfree-heart" onClick={() => handleRemove(f.id)}>
                    <Heart size={16} fill="currentColor" />
                  </button>
                </div>
                <div className="cfree-body">
                  <div className="cfree-name">{s?.name}</div>
                  <div className="cfree-category">{s?.category?.replace('_', ' ')}</div>
                  {s?.location && <div className="cfree-location"><MapPin size={12} /> {s.location}</div>}
                  <div className="cfree-rating"><Star size={13} fill="currentColor" /> {s?.average_rating || 0} ({s?.review_count || 0})</div>
                  <div className="cfree-price">From RWF {Number(s?.price).toLocaleString()}</div>
                  <button className="btn btn-outline cfree-btn" onClick={() => navigate(`/services/${s?.id}`)}>View Service</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
