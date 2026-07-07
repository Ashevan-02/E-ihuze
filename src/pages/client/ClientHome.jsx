import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Home as HomeIcon, Utensils, Camera, Mic, Palette, Car, Shirt, MoreHorizontal,
  MapPin, Star, ShieldCheck, Lock, Sparkles, Headphones, Calendar, Users, DollarSign,
} from 'lucide-react';
import PanelCard from '../../components/dashboard/PanelCard';
import EmptyState from '../../components/dashboard/EmptyState';
import { browseVendors, createWeddingPlan } from '../../api';
import { getHeroImage, getCategoryImage, getAvatarUrl } from '../../utils/stockImages';
import './ClientHome.css';

const CATEGORIES = [
  { key: 'VENUE', label: 'Venues', icon: HomeIcon },
  { key: 'CATERING', label: 'Catering', icon: Utensils },
  { key: 'PHOTOGRAPHY', label: 'Photography', icon: Camera },
  { key: 'MC', label: 'MC / Hosts', icon: Mic },
  { key: 'DECORATION', label: 'Decoration', icon: Palette },
  { key: 'TRANSPORT', label: 'Transport', icon: Car },
  { key: 'BRIDAL_WEAR', label: 'Bridal Wear', icon: Shirt },
  { key: '', label: 'More', icon: MoreHorizontal },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, title: 'Verified & Trusted', sub: 'All vendors are verified for quality and reliability.' },
  { icon: Lock, title: 'Secure Payments', sub: 'Safe and encrypted transactions.' },
  { icon: Sparkles, title: 'Wide Selection', sub: 'Everything you need for your big day.' },
  { icon: Headphones, title: 'Personalized Support', sub: 'Our team is here to help you every step of the way.' },
];

export default function ClientHome() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('find');
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);

  // Find Services fields
  const [findCategory, setFindCategory] = useState('');
  const [findLocation, setFindLocation] = useState('');
  const [findKeyword, setFindKeyword] = useState('');

  // Plan a Wedding fields
  const [weddingDate, setWeddingDate] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [planLocation, setPlanLocation] = useState('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState('');
  const [matchedVendors, setMatchedVendors] = useState(null);

  useEffect(() => {
    browseVendors({}).then(setVendors).catch(() => setVendors([])).finally(() => setLoadingVendors(false));
  }, []);

  const handleFindServices = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (findCategory) params.set('category', findCategory);
    if (findLocation) params.set('location', findLocation);
    if (findKeyword) params.set('q', findKeyword);
    navigate(`/services?${params.toString()}`);
  };

  const handlePlanWedding = async (e) => {
    e.preventDefault();
    setPlanError('');
    setPlanLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const data = await createWeddingPlan({
        wedding_date: weddingDate,
        budget_min: budgetMin || null,
        budget_max: budgetMax || null,
        guest_count: guestCount ? parseInt(guestCount) : null,
        location: planLocation,
      }, token);
      setMatchedVendors(data.matched_vendors);
    } catch (err) {
      setPlanError(err.message || 'Failed to create wedding plan.');
    } finally {
      setPlanLoading(false);
    }
  };

  return (
    <div className="chome-page">
      <section className="chome-hero" style={{ backgroundImage: `linear-gradient(120deg, rgba(0,135,62,0.92), rgba(0,156,74,0.85)), url(${getHeroImage('client-home-hero')})` }}>
        <div className="chome-hero-text">
          <span className="chome-hero-tag">Plan your perfect wedding</span>
          <h1>Plan your <span className="text-gradient">dream wedding</span> with trusted vendors</h1>
          <p>Find, compare and book the best wedding vendors in Rwanda — all in one place.</p>
        </div>

        <div className="chome-search-card">
          <div className="chome-tabs">
            <button className={`chome-tab ${tab === 'find' ? 'chome-tab-active' : ''}`} onClick={() => setTab('find')}>Find Services</button>
            <button className={`chome-tab ${tab === 'plan' ? 'chome-tab-active' : ''}`} onClick={() => setTab('plan')}>Plan a Wedding</button>
          </div>

          {tab === 'find' ? (
            <form className="chome-filter-form" onSubmit={handleFindServices}>
              <div className="chome-filter-grid">
                <div className="cform-group">
                  <label><Users size={13} /> What are you looking for?</label>
                  <select value={findCategory} onChange={e => setFindCategory(e.target.value)}>
                    <option value="">All Wedding Services</option>
                    {CATEGORIES.filter(c => c.key).map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                  </select>
                </div>
                <div className="cform-group">
                  <label><MapPin size={13} /> Location</label>
                  <input value={findLocation} onChange={e => setFindLocation(e.target.value)} placeholder="Kigali, Rwanda" />
                </div>
              </div>
              <div className="cform-group">
                <label>Keyword</label>
                <input value={findKeyword} onChange={e => setFindKeyword(e.target.value)} placeholder="e.g. photographer, garden venue..." />
              </div>
              <button className="btn btn-primary chome-search-btn" type="submit">Find Wedding Vendors</button>
            </form>
          ) : (
            <form className="chome-filter-form" onSubmit={handlePlanWedding}>
              {planError && <p style={{ color: '#EF4444', fontSize: '0.85rem' }}>{planError}</p>}
              <div className="chome-filter-grid">
                <div className="cform-group">
                  <label><Calendar size={13} /> Wedding Date</label>
                  <input type="date" required value={weddingDate} onChange={e => setWeddingDate(e.target.value)} />
                </div>
                <div className="cform-group">
                  <label><Users size={13} /> Guest Count</label>
                  <input type="number" value={guestCount} onChange={e => setGuestCount(e.target.value)} placeholder="e.g. 200" />
                </div>
              </div>
              <div className="chome-filter-grid">
                <div className="cform-group">
                  <label><DollarSign size={13} /> Budget (RWF)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="number" placeholder="Min" value={budgetMin} onChange={e => setBudgetMin(e.target.value)} />
                    <input type="number" placeholder="Max" value={budgetMax} onChange={e => setBudgetMax(e.target.value)} />
                  </div>
                </div>
                <div className="cform-group">
                  <label><MapPin size={13} /> Location</label>
                  <input value={planLocation} onChange={e => setPlanLocation(e.target.value)} placeholder="Kigali, Rwanda" />
                </div>
              </div>
              <button className="btn btn-primary chome-search-btn" type="submit" disabled={planLoading}>
                {planLoading ? 'Matching Vendors…' : 'Get Matched Vendors'}
              </button>
            </form>
          )}
        </div>
      </section>

      {matchedVendors && (
        <PanelCard title="Vendors Matched to Your Wedding Plan">
          {matchedVendors.length > 0 ? (
            <div className="chome-matched-grid">
              {matchedVendors.map(s => (
                <div className="chome-matched-card" key={s.id}>
                  <img className="img-thumb chome-matched-thumb" src={s.cover_image || getCategoryImage(s.category)} alt={s.name} />
                  <div className="clist-name">{s.name}</div>
                  <div className="clist-sub">{s.vendor_name} · {s.location}</div>
                  <div className="clist-sub">From RWF {Number(s.price).toLocaleString()}</div>
                  <button className="btn btn-outline" style={{ marginTop: '0.5rem' }} onClick={() => navigate(`/services/${s.id}`)}>View</button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No vendors matched your criteria yet" subtitle="Try widening your budget or location." />
          )}
        </PanelCard>
      )}

      <div className="chome-section-grid">
        <PanelCard title="Popular Wedding Vendors" action={<Link to="/services">View all</Link>}>
          {loadingVendors ? (
            <div className="cpage-loading">Loading…</div>
          ) : vendors.length === 0 ? (
            <EmptyState title="No vendors available yet" />
          ) : (
            vendors.slice(0, 5).map(v => (
              <div className="clist-row" key={v.id}>
                <img className="cavatar-circle img-avatar" src={getAvatarUrl(v.business_name || v.id)} alt={v.business_name} />
                <div className="clist-body">
                  <div className="clist-name">{v.business_name}</div>
                  <div className="clist-sub">
                    <MapPin size={11} style={{ display: 'inline', marginRight: 2 }} />{v.location}
                    {' · '}<Star size={11} fill="currentColor" style={{ display: 'inline', color: '#F59E0B' }} /> {v.average_rating || 0}
                  </div>
                </div>
                <button className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }} onClick={() => navigate(`/vendors/${v.id}`)}>View</button>
              </div>
            ))
          )}
        </PanelCard>

        <PanelCard title="Explore Wedding Categories" action={<Link to="/services">View all</Link>}>
          <div className="chome-category-grid">
            {CATEGORIES.map(c => (
              <button
                key={c.key || 'more'}
                className="chome-category-btn"
                onClick={() => c.key ? navigate(`/services?category=${c.key}`) : navigate('/services')}
              >
                <span
                  className={`chome-category-icon ${c.key ? 'chome-category-icon-photo' : ''}`}
                  style={c.key ? { backgroundImage: `linear-gradient(rgba(0,135,62,0.55), rgba(0,135,62,0.75)), url(${getCategoryImage(c.key)})` } : undefined}
                >
                  <c.icon size={20} />
                </span>
                {c.label}
              </button>
            ))}
          </div>
        </PanelCard>
      </div>

      <div className="chome-trust-row">
        {TRUST_BADGES.map(b => (
          <div className="chome-trust-card" key={b.title}>
            <b.icon size={22} />
            <div className="clist-name">{b.title}</div>
            <div className="clist-sub">{b.sub}</div>
          </div>
        ))}
      </div>

      <div className="chome-vendor-upsell">
        <div>
          <h3>Are you a service provider?</h3>
          <p>Join ihuze and grow your business today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/login')}>Get Started</button>
      </div>
    </div>
  );
}
