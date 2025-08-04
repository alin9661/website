'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { LayeredBackgroundConfig } from './types';
import styles from './LayeredSVGBackground.module.css';

interface LayeredSVGBackgroundProps {
  config?: LayeredBackgroundConfig;
  className?: string;
}

const defaultConfig: LayeredBackgroundConfig = {
  parallaxIntensity: 0.3,
  mouseParallax: true,
  scrollParallax: true,
  autoGenerate: false,
  shapeCount: 20,
  colorPalette: [
    'rgba(74, 144, 226, 0.3)',   // Blue
    'rgba(155, 89, 182, 0.3)',   // Purple
    'rgba(26, 188, 156, 0.3)',   // Teal
    'rgba(231, 76, 60, 0.3)',    // Red
    'rgba(241, 196, 15, 0.3)',   // Yellow
    'rgba(230, 126, 34, 0.3)',   // Orange
    'rgba(46, 204, 113, 0.3)',   // Green
    'rgba(52, 152, 219, 0.3)'    // Light Blue
  ],
  layerSpeeds: {
    background: 0.2,
    midground: 0.5,
    foreground: 0.8,
    accents: 1.2
  }
};

const LayeredSVGBackground: React.FC<LayeredSVGBackgroundProps> = ({
  config = {},
  className = ''
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const backgroundConfig = { ...defaultConfig, ...config };
  
  const mousePosition = useRef({ x: 0, y: 0 });
  const centerPosition = useRef({ x: 0, y: 0 });
  const scrollY = useRef(0);

  // Update mouse position
  const handleMouseMove = useCallback((e: MouseEvent) => {
    mousePosition.current = { x: e.clientX, y: e.clientY };
  }, []);

  // Update touch position
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length > 0) {
      mousePosition.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, []);

  // Update scroll position
  const handleScroll = useCallback(() => {
    scrollY.current = window.pageYOffset;
  }, []);

  // Update center position on resize
  const handleResize = useCallback(() => {
    centerPosition.current = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    };
  }, []);

  // Update parallax transforms
  const updateParallax = useCallback(() => {
    if (!svgRef.current) return;

    const layers = svgRef.current.querySelectorAll('[data-speed]');
    const { x: mouseX, y: mouseY } = mousePosition.current;
    const { x: centerX, y: centerY } = centerPosition.current;
    
    // Calculate mouse offset
    const mouseXOffset = (mouseX - centerX) / centerX;
    const mouseYOffset = (mouseY - centerY) / centerY;
    const scrollOffset = scrollY.current * 0.5;

    layers.forEach((layer) => {
      const element = layer as HTMLElement;
      const speed = parseFloat(element.dataset.speed || '0.5');
      
      let transformX = 0;
      let transformY = 0;

      // Mouse parallax
      if (backgroundConfig.mouseParallax) {
        const intensity = backgroundConfig.parallaxIntensity || 0.3;
        transformX = mouseXOffset * speed * intensity * 50;
        transformY = mouseYOffset * speed * intensity * 50;
      }

      // Scroll parallax
      if (backgroundConfig.scrollParallax) {
        transformY -= scrollOffset * speed * 0.3;
      }

      // Apply transform
      element.style.transform = `translate(${transformX}px, ${transformY}px)`;
    });
  }, [backgroundConfig.mouseParallax, backgroundConfig.scrollParallax, backgroundConfig.parallaxIntensity]);

  // Animation loop
  const animate = useCallback(() => {
    updateParallax();
    rafRef.current = requestAnimationFrame(animate);
  }, [updateParallax]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(animate);
  }, [animate]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Setup event listeners
  useEffect(() => {
    // Initialize center position
    handleResize();

    // Setup event listeners
    if (backgroundConfig.mouseParallax) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('touchmove', handleTouchMove, { passive: true });
    }

    if (backgroundConfig.scrollParallax) {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    window.addEventListener('resize', handleResize, { passive: true });

    // Visibility change handling
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Start animation
    startAnimation();

    // Mark as loaded
    const timer = setTimeout(() => setIsLoaded(true), 100);

    return () => {
      // Cleanup
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopAnimation();
      clearTimeout(timer);
    };
  }, [
    backgroundConfig.mouseParallax,
    backgroundConfig.scrollParallax,
    handleMouseMove,
    handleTouchMove,
    handleScroll,
    handleResize,
    startAnimation,
    stopAnimation
  ]);

  return (
    <div 
      ref={containerRef}
      className={`${styles.backgroundContainer} ${className}`}
    >
      <svg 
        ref={svgRef}
        className={`${styles.backgroundSvg} ${isLoaded ? styles.loaded : styles.loading}`}
        viewBox="0 0 1920 1080" 
        xmlns="http://www.w3.org/2000/svg"
        data-mouse-parallax={backgroundConfig.mouseParallax}
        aria-hidden="true"
      >
        {/* Background Layer (Slowest) */}
        <g 
          className={`${styles.layer} ${styles.layerBackground}`} 
          data-speed={backgroundConfig.layerSpeeds?.background || 0.2}
        >
          <circle cx="1600" cy="200" r="150" fill="rgba(74, 144, 226, 0.3)"/>
          <circle cx="300" cy="800" r="200" fill="rgba(155, 89, 182, 0.2)"/>
          <polygon points="1400,900 1600,700 1800,900" fill="rgba(26, 188, 156, 0.25)"/>
        </g>
        
        {/* Mid-ground Layer (Medium speed) */}
        <g 
          className={`${styles.layer} ${styles.layerMidground}`} 
          data-speed={backgroundConfig.layerSpeeds?.midground || 0.5}
        >
          <rect x="100" y="300" width="200" height="200" rx="20" fill="rgba(231, 76, 60, 0.4)"/>
          <circle cx="1200" cy="600" r="100" fill="rgba(241, 196, 15, 0.4)"/>
          <polygon points="1500,300 1650,150 1800,300 1650,450" fill="rgba(142, 68, 173, 0.35)"/>
        </g>
        
        {/* Foreground Layer (Faster) */}
        <g 
          className={`${styles.layer} ${styles.layerForeground}`} 
          data-speed={backgroundConfig.layerSpeeds?.foreground || 0.8}
        >
          <circle cx="200" cy="200" r="80" fill="rgba(52, 152, 219, 0.6)"/>
          <rect x="1400" y="400" width="150" height="150" rx="15" fill="rgba(46, 204, 113, 0.5)"/>
          <polygon points="800,100 900,250 700,250" fill="rgba(230, 126, 34, 0.55)"/>
        </g>
        
        {/* Accent Elements (Fastest) */}
        <g 
          className={`${styles.layer} ${styles.layerAccents}`} 
          data-speed={backgroundConfig.layerSpeeds?.accents || 1.2}
        >
          <circle cx="960" cy="540" r="30" fill="rgba(231, 76, 60, 0.7)"/>
          <circle cx="600" cy="400" r="25" fill="rgba(155, 89, 182, 0.6)"/>
          <circle cx="1300" cy="700" r="35" fill="rgba(52, 152, 219, 0.8)"/>
        </g>
      </svg>
    </div>
  );
};

export default LayeredSVGBackground;