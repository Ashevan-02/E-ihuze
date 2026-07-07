import React, { useState, useRef } from 'react';
import './FabricButton.css';

/**
 * FabricButton – a button with a fabric-like texture that deforms based on mouse position.
 * Props:
 *   children – button label
 *   className – additional CSS classes
 *   onClick – click handler
 */
export default function FabricButton({ children, className = '', onClick }) {
  const buttonRef = useRef(null);
  const [styleVars, setStyleVars] = useState({});

  const handleMouseMove = (e) => {
    const rect = buttonRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setStyleVars({ '--mx': `${x}%`, '--my': `${y}%` });
  };

  const handleMouseLeave = () => {
    setStyleVars({ '--mx': '50%', '--my': '50%' });
  };

  return (
    <button
      ref={buttonRef}
      className={`btn-fabric ${className}`}
      style={styleVars}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      {children}
      {/* SVG filter for fabric effect */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="fabricNoise" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
    </button>
  );
}
