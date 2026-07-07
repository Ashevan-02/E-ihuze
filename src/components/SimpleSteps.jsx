import { motion } from 'framer-motion';
import { Search, CheckCircle, CreditCard, Clock } from 'lucide-react';
import './SimpleSteps.css';

const STEPS = [
  { id: '01', icon: Search,       title: 'Search Services',     desc: 'Browse top providers across Rwanda — from photography to food.' },
  { id: '02', icon: CheckCircle,  title: 'Pick Your Provider',  desc: 'Compare prices, ratings, and reviews, then choose the one you love.' },
  { id: '03', icon: CreditCard,   title: 'Pay Securely',        desc: 'Use trusted payment methods — Mobile Money, Card, or Cash.' },
  { id: '04', icon: Clock,        title: 'Get Served Fast',     desc: 'Your work is delivered on time, exactly how you want it.' },
];

export default function SimpleSteps() {
  return (
    <section className="timeline-section container" id="section-steps">
      <motion.h2
        className="timeline-main-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        Simple Steps to Great Services
      </motion.h2>

      <div className="timeline-container">
        <div className="timeline-steps">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="timeline-step-wrapper">
                <motion.div
                  className="timeline-step"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12, duration: 0.5 }}
                >
                  <div className="step-circle">{step.id}</div>
                  <div className="step-icon"><Icon size={22} strokeWidth={2} /></div>
                  <h3 className="step-t-title">{step.title}</h3>
                  <p className="step-t-desc">{step.desc}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
