import React, { useState } from 'react';
import './ServicesSlider.css';
import LoginModal from './LoginModal';

const SERVICES = [
  "VENUES", "DECORATION", "PHOTOGRAPHY", "CATERING", "TRANSPORT", "MC/HOST"
];

export default function ServicesSlider() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleServiceClick = () => {
    // Simulated check: User is not logged in, so show modal
    setIsLoginModalOpen(true);
  };

  return (
    <>
      <section className="services-ticker-section">
        <div className="ticker-track-wrapper">
          <div className="ticker-track-continuous">
            {SERVICES.map((service, index) => (
              <React.Fragment key={index}>
                <span className="ticker-item" onClick={handleServiceClick}>
                  {service}
                </span>
                <span className="ticker-separator">✦</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  );
}
