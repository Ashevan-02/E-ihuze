import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './HowItWorks.css';

const CONTENT = {
  title1: 'Our trusted',
  title2: 'partners.',
  slides: [
    {
      num: '01',
      label: 'Premium Catering',
      heading: 'Cuisine Courier',
      desc: 'A premium catering company bringing world-class culinary experiences to your events across Rwanda.',
      img: '/catering.webp',
      handle: '@cuisinecouriers',

      position: 'center',
    },
    {
      num: '02',
      label: 'Event Venue · Kabuga, Rwanda',
      heading: 'Jalia Hall & Garden',
      desc: 'A versatile venue in Kabuga hosting weddings, receptions, and festivals — with a bar, dining, and an atmosphere guests consistently love.',
      img: '/venue.webp',
      handle: '@jaliahall',

      position: 'center',
    },
    {
      num: '03',
      label: 'Photography',
      heading: 'Franck Axel Nyabagabo',
      desc: 'Commercials, events, luxury weddings and destination shoots — 55.8K followers and a portfolio that speaks for itself.',
      img: '/photographer.jpg',
      handle: '@franckaxel',

      position: 'top center',
    },
  ],
};

const INTERVAL = 6000;

const slideVariants = {
  enter: { x: '100%' },
  center: { x: 0 },
  exit: { x: '-100%' },
};

const overlayVariants = {
  enter: { opacity: 0, y: 30 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -30 },
};

export default function HowItWorks() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);
  const progressRef = useRef(null);

  const startTimer = () => {
    setProgress(0);
    clearInterval(intervalRef.current);
    clearInterval(progressRef.current);

    const startTime = Date.now();
    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min((elapsed / INTERVAL) * 100, 100));
    }, 30);

    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % CONTENT.slides.length);
    }, INTERVAL);
  };

  useEffect(() => {
    startTimer();
    return () => {
      clearInterval(intervalRef.current);
      clearInterval(progressRef.current);
    };
  }, [CONTENT.slides.length]);

  const goTo = (index) => {
    setCurrent(index);
    startTimer();
  };

  const slide = CONTENT.slides[current];

  return (
    <section className="hiw-section" id="section-1">
      <div className="hiw-inner container">

        {/* Header */}
        <motion.div
          className="hiw-header"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="hiw-title">
            {CONTENT.title1} <span className="text-gradient">{CONTENT.title2}</span>
          </h2>
        </motion.div>

        {/* Full Bleed Slideshow */}
        <div className="hiw-stage-fullscreen">

          {/* Image Layer */}
          <div className="hiw-image-layer">
            <AnimatePresence mode="wait">
              <motion.img
                key={current}
                src={slide.img}
                alt={slide.label}
                className="hiw-fullscreen-img"
                style={{ objectPosition: slide.position || 'center' }}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
              />
            </AnimatePresence>
            {/* Dark gradient overlay for text readability */}
            <div className="hiw-gradient-overlay" />
          </div>

          {/* Text Overlay */}
          <div className="hiw-overlay-content">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                className="hiw-text-box"
                variants={overlayVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1], delay: 0.2 }}
              >
                <span className="hiw-slide-num">{slide.num}</span>
                <p className="hiw-slide-label">{slide.label}</p>
                <h3 className="hiw-slide-heading">{slide.heading}</h3>
                <p className="hiw-slide-desc">{slide.desc}</p>
                <div className="hiw-partner-badge">
                  <span className="hiw-partner-handle">{slide.handle}</span>
                  <span className="hiw-partner-sep">·</span>
                  <span className="hiw-partner-followers">{slide.followers}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controls at bottom */}
            <div className="hiw-controls">
              <div className="hiw-dots">
                {CONTENT.slides.map((_, i) => (
                  <button
                    key={i}
                    className={`hiw-dot ${i === current ? 'active' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
              <div className="hiw-progress-bar">
                <div className="hiw-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

