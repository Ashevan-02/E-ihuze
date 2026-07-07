import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, User } from 'lucide-react';
import './LoginModal.css';

export default function LoginModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-backdrop">
          <motion.div 
            className="login-modal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
          >
            <button className="modal-close-btn" onClick={onClose}>
              <X size={20} />
            </button>

            <div className="modal-header">
              <span className="step-badge">STEP 1 OF 2</span>
              <h2>How will you use <span className="brand-text">E-Ihuze</span>?</h2>
              <p>Pick the one that fits you best. You can change it later.</p>
            </div>

            <div className="modal-options">
              {/* Vendor Option */}
              <button className="modal-option-card">
                <div className="option-icon bg-blue">
                  <Camera size={24} color="#fff" />
                </div>
                <div className="option-content">
                  <span className="option-tag">FOR CREATORS & VENDORS</span>
                  <h3>Service Provider</h3>
                  <p>Join as a verified pro - build your portfolio</p>
                </div>
                <div className="option-arrow">›</div>
              </button>

              {/* Client Option */}
              <button className="modal-option-card">
                <div className="option-icon bg-pink">
                  <User size={24} color="#fff" />
                </div>
                <div className="option-content">
                  <span className="option-tag">FOR CUSTOMERS</span>
                  <h3>Client</h3>
                  <p>Find and book trusted creative talent</p>
                </div>
                <div className="option-arrow">›</div>
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
