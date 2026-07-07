import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Star } from 'lucide-react';
import './ServiceSearch.css';
import { searchServices } from '../api';

export default function ServiceSearch({ t, featured }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) { setResults(null); return; }
    setLoading(true);
    const data = await searchServices(query);
    setResults(data.results);
    setLoading(false);
  };

  const display = results ?? featured;

  return (
    <section className="search-section container">
      <motion.div 
        className="browser-window glass"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
      >
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <div className="browser-url">
            🌐 e-ihuze.rw
          </div>
        </div>

        <div className="browser-body">
          <div className="search-bar-wrapper">
            <div className="search-input-container">
              <Search size={18} className="search-icon" />
              <input
                className="search-input"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder={t?.search_placeholder || "Shakisha serivisi..."}
              />
            </div>
            <button className="btn btn-search" onClick={handleSearch}>
              {t?.search_btn || "Shaka"}
            </button>
          </div>

          <div className="search-results">
            {loading && <p className="loading-text">Loading...</p>}
            
            {!loading && display?.map((svc, index) => (
              <motion.div 
                key={svc.id} 
                className="service-card"
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <div className="service-img-wrapper">
                  <img src={svc.image} alt={svc.title || 'Service'} className="service-img" />
                </div>
                <div className="service-info">
                  <div className="service-placeholders">
                    <div className="shimmer-line short"></div>
                  </div>
                  <div className="service-rating">
                    <Star size={14} className="star-icon" fill="currentColor" />
                    <span>{svc.rating || '4.9'}</span>
                  </div>
                </div>
              </motion.div>
            ))}

            {!loading && (!display || display.length === 0) && (
              <p className="loading-text">No results found.</p>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
