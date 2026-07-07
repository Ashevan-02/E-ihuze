import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Users } from 'lucide-react';
import EmptyState from '../../components/dashboard/EmptyState';
import { browseVendors } from '../../api';
import { getCategoryImage, getAvatarUrl } from '../../utils/stockImages';
import './VendorFreelancers.css';

const CATEGORIES = ['', 'PHOTOGRAPHY', 'CATERING', 'MC', 'DECORATION', 'VENUE', 'MAKEUP', 'MUSIC', 'TRANSPORT', 'BRIDAL_WEAR', 'WEDDING_PLANNER', 'OTHER'];

export default function VendorFreelancers() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    setLoading(true);
    browseVendors({ search, category, location }).then(setVendors).catch(() => setVendors([])).finally(() => setLoading(false));
  }, [search, category, location]);

  return (
    <div className="vpage">
      <div className="vfree-filters">
        <div className="vfree-search">
          <Search size={16} />
          <input placeholder="Search freelancers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
        </select>
        <select value={location} onChange={e => setLocation(e.target.value)}>
          <option value="">All Locations</option>
          <option value="Kigali">Kigali</option>
          <option value="Huye">Huye</option>
          <option value="Musanze">Musanze</option>
          <option value="Gisenyi">Gisenyi</option>
        </select>
      </div>

      {loading ? (
        <div className="vpage-loading">Loading freelancers…</div>
      ) : vendors.length === 0 ? (
        <EmptyState icon={Users} title="No freelancers found" />
      ) : (
        <div className="vfree-grid">
          {vendors.map(v => (
            <div className="vfree-card" key={v.id}>
              <div className="vfree-photo">
                <img className="img-thumb" src={getCategoryImage(v.business_category)} alt={v.business_name} />
                <img className="vfree-owner-avatar img-avatar" src={getAvatarUrl(v.business_name || v.id)} alt="" />
              </div>
              <div className="vfree-body">
                <div className="vfree-name">{v.business_name}</div>
                <div className="vfree-category">{v.business_category?.replace('_', ' ')}</div>
                {v.location && (
                  <div className="vfree-location"><MapPin size={12} /> {v.location}</div>
                )}
                <div className="vfree-rating">
                  <Star size={13} fill="currentColor" /> {v.average_rating || 0} ({v.total_reviews || 0})
                </div>
                {v.min_price && <div className="vfree-price">From RWF {Number(v.min_price).toLocaleString()}</div>}
                <button className="btn btn-outline vfree-btn" onClick={() => navigate(`/vendors/${v.id}`)}>
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
