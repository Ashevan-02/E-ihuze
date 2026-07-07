import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getServices } from '../api';
import { Search, Star, MapPin, ArrowLeft, Camera, Utensils, Home, Palette, Car, Mic } from 'lucide-react';
import './ServicesPage.css';

const CATEGORIES = [
  { id: 'VENUE', label: 'Wedding Venues', desc: 'Find the perfect ballroom, garden, or hall for your special day.', iconKey: 'VENUE' },
  { id: 'CATERING', label: 'Catering Services', desc: 'Delight your guests with exquisite buffet spreads and custom menus.', iconKey: 'CATERING' },
  { id: 'PHOTOGRAPHY', label: 'Photography', desc: 'Capture every beautiful smile and raw emotion with professional lenses.', iconKey: 'PHOTOGRAPHY' },
  { id: 'DECORATION', label: 'Decoration & Design', desc: 'Exquisite designs, floral setups, and bespoke theme configurations.', iconKey: 'DECORATION' },
  { id: 'TRANSPORT', label: 'Luxury Transport', desc: 'Travel in luxury and style with specialized VIP carriage options.', iconKey: 'TRANSPORT' },
  { id: 'MC', label: 'MC & Event Hosts', desc: 'Engaging hosts to lead and inject high energy into your occasion.', iconKey: 'MC' },
];

const CATEGORY_ICONS = {
  VENUE: Home,
  CATERING: Utensils,
  PHOTOGRAPHY: Camera,
  DECORATION: Palette,
  TRANSPORT: Car,
  MC: Mic,
};

export default function ServicesPage({ user }) {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedCategory) return;
    setLoading(true);
    getServices(selectedCategory)
      .then(data => {
        setServices(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [selectedCategory]);

  const handleCategoryClick = (catId) => {
    if (!user) {
      navigate('/login', { 
        state: { message: 'Please sign in or sign up to view available vendors and listings inside this category.' } 
      });
    } else {
      setSelectedCategory(catId);
    }
  };

  const filteredServices = services.filter(svc => 
    svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    svc.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    svc.vendor_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getImageUrl = (coverImage) => {
    if (!coverImage) return '/venue.webp';
    if (coverImage.startsWith('http')) return coverImage;
    return `http://localhost:8000${coverImage}`;
  };

  // 1. Grid of categories view for guests / initial browse
  if (!selectedCategory) {
    return (
      <div className="services-page-wrapper">
        {/* Full-width Banner with Photo backdrop */}
        <div className="services-cat-banner">
          <div className="banner-overlay" />
          <div className="banner-content text-center">
            <h1 className="banner-title">Our Services</h1>
          </div>
        </div>

        <div className="services-page container">
          <div className="services-cat-header text-center">
            <span className="cat-badge">FEATURES SERVICES</span>
            <h1 className="cat-main-title">A wide range of event & lifestyle services</h1>
            <p className="cat-subtitle">
              Choose a service category to discover vetted providers, check reviews, and book instantly.
            </p>
          </div>

          <div className="category-cards-grid">
            {CATEGORIES.map(cat => {
              const IconComponent = CATEGORY_ICONS[cat.iconKey] || Home;
              return (
                <div 
                  key={cat.id} 
                  className="cat-card glass"
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  <div className="cat-card-icon-wrapper">
                    <IconComponent size={28} className="cat-card-icon" />
                  </div>
                  <h3 className="cat-card-title">{cat.label}</h3>
                  <p className="cat-card-desc">{cat.desc}</p>
                  <button className="cat-card-link-btn">
                    <span>➔</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const selectedCategoryMeta = CATEGORIES.find(c => c.id === selectedCategory);

  // 2. Service listings view inside selected category
  return (
    <div className="services-page-wrapper">
      {/* Full-width Banner with Photo backdrop */}
      <div className="services-cat-banner">
        <div className="banner-overlay" />
        <div className="banner-content text-center">
          <h1 className="banner-title">{selectedCategoryMeta?.label || 'Services'}</h1>
        </div>
      </div>

      <div className="services-page container">
        
        <div className="back-navigation-row">
          <button 
            onClick={() => setSelectedCategory(null)} 
            className="btn btn-outline back-cat-btn"
          >
            <ArrowLeft size={16} /> Back to Categories
          </button>
        </div>

        {/* Search Header */}
        <div className="services-header glass">
          <h1 className="services-title text-gradient">
            {selectedCategoryMeta?.label || 'Available Services'}
          </h1>
          <p className="services-subtitle">
            {selectedCategoryMeta?.desc || 'Find and book the best vendors across Rwanda.'}
          </p>
          
          <div className="search-bar">
            <Search size={20} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by name, location, or provider..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="loading-state">
            <p>Loading premium category providers...</p>
          </div>
        ) : (
          <div className="services-grid">
            {filteredServices.map(svc => (
              <div 
                key={svc.id} 
                className="service-card-item glass"
                onClick={() => navigate(`/services/${svc.id}`)}
              >
                <div className="card-image-wrapper">
                  <img 
                    src={getImageUrl(svc.cover_image)} 
                    alt={svc.name} 
                    className="card-image"
                    onError={(e) => { e.target.src = '/venue.webp'; }}
                  />
                  <span className="card-category-tag">{svc.category}</span>
                </div>
                
                <div className="card-info">
                  <h3 className="card-name">{svc.name}</h3>
                  <p className="card-vendor">by {svc.vendor_name}</p>
                  
                  <div className="card-meta">
                    <span className="card-location">
                      <MapPin size={14} /> {svc.location || 'Kigali, Rwanda'}
                    </span>
                    {svc.average_rating > 0 && (
                      <span className="card-rating">
                        <Star size={14} fill="currentColor" /> {svc.average_rating} ({svc.review_count})
                      </span>
                    )}
                  </div>

                  <div className="card-pricing">
                    <div className="price-tag">
                      <span className="price-amount">{parseFloat(svc.price).toLocaleString()} RWF</span>
                      <span className="price-unit"> / {svc.price_description || 'event'}</span>
                    </div>
                    <button className="btn btn-outline card-btn">Details</button>
                  </div>
                </div>
              </div>
            ))}

            {filteredServices.length === 0 && (
              <div className="empty-state">
                <p>No providers or services found in this category yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
