'use client';

import React from 'react';
import { AnimationRegistryProvider } from '../../shared/components';
import Navigation from './Navigation';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import ProjectsSection from './sections/ProjectsSection';
import ExperienceSection from './sections/ExperienceSection';
import ServicesSection from './sections/ServicesSection';
import AnimationShowcaseSection from './sections/AnimationShowcaseSection';
import ContactSection from './sections/ContactSection';
import Footer from './Footer';

const Portfolio: React.FC = () => {
  return (
    <AnimationRegistryProvider>
      <div className="portfolio-container">
        <Navigation />
        
        <main className="portfolio-main">
          <HeroSection />
          <AboutSection />
          <ProjectsSection />
          <ExperienceSection />
          <ServicesSection />
          <AnimationShowcaseSection />
          <ContactSection />
        </main>
        
        <Footer />
      </div>
    </AnimationRegistryProvider>
  );
};

export default Portfolio;