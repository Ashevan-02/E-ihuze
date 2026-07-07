import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import './Testimonials.css';

const FALLBACK_DATA = [
  { id: 1, name: 'Aline Uwase', role: 'Client', rating: 5, content: "Amazing experience! The platform is easy to use and finding great services is super fast.", avatar: "https://ui-avatars.com/api/?name=Aline+Uwase&background=00873e&color=fff&size=100&bold=true" },
  { id: 2, name: 'Eric Mugisha', role: 'Vendor', rating: 5, content: "E-IHUZE helped me find many clients. The platform design is great and easy to use.", avatar: "https://ui-avatars.com/api/?name=Eric+Mugisha&background=009c4a&color=fff&size=100&bold=true" },
];

export default function Testimonials({ testimonials }) {
  const data = testimonials?.length > 0 ? testimonials : FALLBACK_DATA;

  return (
    <section className="testimonials container" id="section-3">
      <motion.h2
        className="testimonials-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        What our users say.
      </motion.h2>

      <div className="testimonials-grid">
        {data.map((item, index) => (
          <motion.div
            key={item.id}
            className="testimonial-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.12, duration: 0.5 }}
          >
            <div className="testimonial-stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill={i < item.rating ? 'currentColor' : 'none'} className={i < item.rating ? 'star-filled' : 'star-empty'} />
              ))}
            </div>

            <p className="testimonial-content">"{item.content}"</p>

            <div className="testimonial-header">
              <img src={item.avatar} alt={item.name} className="testimonial-avatar" />
              <div>
                <p className="testimonial-name">{item.name}</p>
                <p className="testimonial-role">{item.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
