import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import './FooterCTA.css';

export default function FooterCTA() {
  return (
    <section className="cta-section">
      <div className="cta-box">
        <div className="cta-glow" />

        <div className="cta-content">
          <motion.div
            className="cta-left-block"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <h2 className="cta-title">
              <span className="cta-title-dark">Get started on </span>
              <span className="cta-title-green">E-IHUZE now</span>
            </h2>
            <p className="cta-sub">Join the community that connects the best services in Rwanda. No app to download — just open your browser.</p>
          </motion.div>

          <motion.div
            className="cta-right-block"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          >
            <button className="cta-btn-primary">
              Register for free <ArrowRight size={17} />
            </button>
            <button className="cta-btn-secondary">
              Login
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
