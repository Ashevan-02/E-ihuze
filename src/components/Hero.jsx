import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Hero.css';

import imgVenues from '../assets/4.jpeg';
import imgCatering from '../assets/2.jpeg';
import imgPhotography from '../assets/7.jpeg';

const SLIDES = [
  {
    id: 1,
    image: '/kigali.jpeg', // Using the photo from the public folder
    badge: "DISCOVER EXCELLENCE",
    title: "Connect with the Best Services Across Rwanda!",
    sub: "Top service providers in Rwanda — all in one place."
  },
  {
    id: 2,
    image: imgVenues,
    badge: "BREATHTAKING VENUES",
    title: "The Perfect Location",
    sub: "Find the ideal setting for your special day."
  },
  {
    id: 3,
    image: imgCatering,
    badge: "WORLD-CLASS CATERING",
    title: "Exquisite Culinary Experiences",
    sub: "Delight your guests with unmatched flavor."
  },
  {
    id: 4,
    image: imgPhotography,
    badge: "VISIONARY PHOTOGRAPHY",
    title: "Capture Every Moment",
    sub: "Work with the best photographers in the business."
  }
];

export default function Hero({ dark }) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000); // Slower, 6 seconds
    return () => clearInterval(timer);
  }, [currentIndex]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  // Continuous cinematic zoom (Ken Burns effect) crossfade transition
  const fadeVariants = {
    enter: { opacity: 0, scale: 1 },
    center: { 
      opacity: 1, 
      scale: 1.08, 
      transition: { 
        opacity: { duration: 1.5, ease: "easeInOut" },
        scale: { duration: 6.2, ease: "linear" }
      } 
    },
    exit: { 
      opacity: 0, 
      scale: 1.15, 
      transition: { duration: 1.5, ease: "easeInOut" } 
    },
  };

  return (
    <section className="hero-slideshow-section">
      <AnimatePresence initial={false}>
        <motion.div
          key={currentIndex}
          variants={fadeVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="hero-slide-bg"
        >
          <img src={SLIDES[currentIndex].image} alt="hero background" className="hero-slide-img" />
          <div className="hero-slide-overlay" />
        </motion.div>
      </AnimatePresence>

      <div className="hero-content container">
        <AnimatePresence mode="wait">
          <motion.h1
            key={`title-${currentIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="hero-title-modern"
          >
            {SLIDES[currentIndex].title}
          </motion.h1>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`sub-${currentIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="hero-sub-modern"
          >
            {SLIDES[currentIndex].sub}
          </motion.p>
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <button onClick={() => navigate('/services')} className="hero-cta-btn">Find a Service</button>
        </motion.div>
      </div>

      <div className="hero-controls">
        <div className="hero-dots">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              className={`hero-dot ${idx === currentIndex ? 'active' : ''}`}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
