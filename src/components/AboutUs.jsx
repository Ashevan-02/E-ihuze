import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './AboutUs.css';

const PILLARS = [
  { title: 'Verified Pros', desc: 'Vendors you can trust' },
  { title: 'Fast Booking', desc: 'Secure in minutes' },
  { title: 'One Platform', desc: 'All service categories' },
  { title: 'Local Focus', desc: 'Built for Rwanda' },
];

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    <section className="about-section" id="about">
      <div className="container">
        
        {/* Top Grid: Title Left, Description & Button Right */}
        <div className="about-grid">
          
          <motion.div
            className="about-left"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <h2 className="about-title">
              Streamlining event services, performance and trust.
            </h2>
          </motion.div>

          <motion.div
            className="about-right"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          >
            <p className="about-desc">
              E‑Ihuze integrates wedding venues, caterers, photographers, and entertainment into a single, cohesive booking platform. Designed specifically for hosts and service providers across Rwanda, the platform removes manual guesswork, timing issues, and booking risks.
            </p>
            <button 
              onClick={() => navigate('/services')} 
              className="about-cta-btn"
            >
              Browse Services <ArrowRight size={16} />
            </button>
          </motion.div>

        </div>

        {/* Bottom Row: Pillars in a straight line */}
        <motion.div 
          className="about-bottom-pillars"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
        >
          {PILLARS.map((item, i) => (
            <div key={i} className="about-pillar-item">
              <span className="pillar-tick-num">✓</span>
              <div className="pillar-meta">
                <h4 className="pillar-meta-title">{item.title}</h4>
                <p className="pillar-meta-desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
