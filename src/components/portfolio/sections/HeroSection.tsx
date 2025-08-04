'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimationWrapper } from '../../../shared/components';

const roleTexts = [
  'Creative Developer',
  'Animation Specialist', 
  'UI/UX Engineer',
  'Full-Stack Developer'
];

const HeroSection: React.FC = () => {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRoleIndex((prev) => (prev + 1) % roleTexts.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const scrollToNext = () => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      const navHeight = 80;
      const elementPosition = aboutSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="hero" className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Background Animation - Video Parallax from Animation 01 */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"></div>
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center text-white px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {/* Name with Animation 01 */}
        <div className="mb-8">
          <AnimationWrapper
            animationId="01"
            text="Aaron Lin"
            className="text-6xl sm:text-8xl lg:text-9xl font-bold mb-4"
            config={{
              duration: 2000,
              trigger: 'onMount',
              autoStart: true
            }}
          />
        </div>

        {/* Dynamic Role Title */}
        <div className="mb-8 h-16 flex items-center justify-center">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-light text-blue-200 transition-all duration-500">
            {roleTexts[currentRoleIndex]}
          </h2>
        </div>

        {/* Tagline */}
        <div className="mb-12">
          <p className="text-lg sm:text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Bringing Ideas to Life Through Code and Motion
          </p>
          <p className="text-base sm:text-lg text-gray-400 mt-4 max-w-2xl mx-auto">
            Crafting immersive digital experiences through innovative animations and cutting-edge web technologies.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <button
            onClick={() => {
              const projectsSection = document.getElementById('projects');
              if (projectsSection) {
                const navHeight = 80;
                const elementPosition = projectsSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
              }
            }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            View My Work
          </button>
          <button
            onClick={() => {
              const animationsSection = document.getElementById('animations');
              if (animationsSection) {
                const navHeight = 80;
                const elementPosition = animationsSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
              }
            }}
            className="border-2 border-white/30 hover:border-white/50 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 backdrop-blur-sm hover:bg-white/10"
          >
            Explore Animations
          </button>
        </div>

        {/* Scroll Indicator */}
        <div className="animate-bounce">
          <button
            onClick={scrollToNext}
            className="text-white/70 hover:text-white transition-colors duration-300"
            aria-label="Scroll to next section"
          >
            <ChevronDown size={32} />
          </button>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-10 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-20 w-3 h-3 bg-purple-400 rounded-full animate-pulse animation-delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-1 h-1 bg-white rounded-full animate-pulse animation-delay-2000"></div>
      </div>

      <style jsx>{`
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;