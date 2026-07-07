import { useEffect, useState } from 'react';
import { getLanding } from '../api';
import Hero from '../components/Hero';
import SimpleSteps from '../components/SimpleSteps';
import ServicesSlider from '../components/ServicesSlider';
import HowItWorks from '../components/HowItWorks';
import AboutUs from '../components/AboutUs';
import Testimonials from '../components/Testimonials';
import FooterCTA from '../components/FooterCTA';

export default function LandingPage({ dark }) {
  const [data, setData] = useState({ featured_services: [], testimonials: [], service_categories: [] });

  useEffect(() => {
    getLanding().then(setData).catch(() => {});
  }, []);

  return (
    <>
      <Hero dark={dark} />
      <ServicesSlider />
      <HowItWorks />
      <AboutUs />
      <SimpleSteps />
      <Testimonials testimonials={data.testimonials} />
      <FooterCTA />
    </>
  );
}
