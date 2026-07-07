import React from 'react';
import img2 from '../assets/2.jpeg'; // Catering
import img4 from '../assets/4.jpeg'; // Event Hall
import img7 from '../assets/7.jpeg'; // Photography

const BentoGrid = () => {
  return (
    <div className="bento-grid">
      <img src={img2} alt="Catering" className="col-img" />
      <img src={img4} alt="Event Hall" className="col-img" />
      <img src={img7} alt="Photography" className="col-img" />
    </div>
  );
};

export default BentoGrid;
