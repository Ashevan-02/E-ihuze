import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, MapPin } from 'lucide-react';
import { getVendorPublicProfile } from '../../api';
import { getCategoryImage, getAvatarUrl, getPortfolioImages } from '../../utils/stockImages';
import './VendorPublicProfile.css';

export default function VendorPublicProfile({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('profile');
  const [contactNote, setContactNote] = useState('');

  useEffect(() => {
    getVendorPublicProfile(id).then(setProfile).catch(() => setProfile(null)).finally(() => setLoading(false));
  }, [id]);

  const handleContact = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setContactNote('Messaging vendors from a public profile is coming soon — check back shortly.');
    setTimeout(() => setContactNote(''), 4000);
  };

  if (loading) return <div className="vpage-loading">Loading profile…</div>;
  if (!profile) return <div className="vpage-loading">Vendor not found.</div>;

  const portfolioImages = (profile.portfolio || '').split(',').map(s => s.trim()).filter(Boolean);
  const galleryImages = portfolioImages.length > 0 ? portfolioImages : getPortfolioImages(profile.business_name || id, 4);

  return (
    <div className="vpp-page">
      <header className="vpp-header">
        <button className="vpp-back" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <Link to="/" className="vpp-wordmark">ihuze</Link>
        <span style={{ width: 20 }} />
      </header>

      {view === 'profile' ? (
        <>
          <div className="vpp-cover" style={{ backgroundImage: `linear-gradient(rgba(0,135,62,0.35), rgba(0,135,62,0.55)), url(${getCategoryImage(profile.business_category)})` }}>
            <img className="vpp-avatar img-avatar" src={getAvatarUrl(profile.business_name || id)} alt={profile.business_name} />
          </div>

          <div className="vpp-identity">
            <h1>{profile.business_name}</h1>
            <p className="vpp-category">{profile.business_category?.replace('_', ' ')}</p>
            {profile.location && <p className="vpp-location"><MapPin size={13} /> {profile.location}</p>}
            <button className="vpp-rating-row" onClick={() => setView('reviews')}>
              <Star size={14} fill="currentColor" /> {profile.average_rating} ({profile.total_reviews} reviews)
            </button>
            <button className="btn btn-primary vpp-contact-btn" onClick={handleContact}>Contact</button>
            {contactNote && <p className="vpp-note">{contactNote}</p>}
          </div>

          {profile.description && (
            <section className="vpp-section">
              <h3>About</h3>
              <p>{profile.description}</p>
            </section>
          )}

          <section className="vpp-section">
            <h3>Services</h3>
            <div className="vpp-service-list">
              {profile.services?.length > 0 ? profile.services.map(s => (
                <div className="vpp-service-row" key={s.id}>
                  <span>{s.name}</span>
                  <span className="vpp-service-price">From RWF {Number(s.price).toLocaleString()}</span>
                </div>
              )) : <p className="vpp-empty-text">No services listed yet.</p>}
            </div>
          </section>

          <section className="vpp-section">
            <h3>Portfolio</h3>
            <div className="vpp-portfolio-row">
              {galleryImages.map((src, i) => (
                <div className="vpp-portfolio-thumb" key={i}><img className="img-thumb" src={src} alt="" /></div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="vpp-reviews-view">
          <div className="vpp-reviews-summary">
            <div className="vpp-avg-rating">{profile.average_rating}</div>
            <div className="vstars-row-static">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} fill={i < Math.round(profile.average_rating) ? 'currentColor' : 'none'} />
              ))}
            </div>
            <p>({profile.total_reviews} reviews)</p>
          </div>

          <div className="vpp-review-list">
            {profile.reviews?.length > 0 ? profile.reviews.map(r => (
              <div className="vpp-review-card" key={r.id}>
                <div className="vpp-review-top">
                  <img className="vpp-review-avatar img-avatar" src={getAvatarUrl(r.client_name || r.id)} alt="" />
                  <div>
                    <div className="vpp-review-name">{r.client_name}</div>
                    <div className="vpp-review-date">{new Date(r.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="vstars-row-static">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className="vpp-review-comment">{r.comment}</p>
              </div>
            )) : <p className="vpp-empty-text">No reviews yet.</p>}
          </div>

          <button className="btn btn-primary vpp-back-to-profile" onClick={() => setView('profile')}>
            Back to Profile
          </button>
        </div>
      )}
    </div>
  );
}
