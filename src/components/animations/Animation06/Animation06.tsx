'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import styles from './Animation06.module.css';
import PhotoZoomBackground from './PhotoZoomBackground';
import { useAnimation06 } from './hooks/useAnimation06';
import { Animation06Config } from './types';

const defaultConfig: Animation06Config = {
  // Liquid fill configuration
  fillSpeed: 0.02,
  maxFillHeight: 100,
  waveAmplitude: 20,
  waveFrequency: 0.01,
  scrollSensitivity: 0.8,
  autoFill: false,
  fillDirection: 'bottom-to-top',
  liquidColors: ['#00d4ff', '#0099cc', '#ff6b6b', '#4ecdc4'],
  clipPathSteps: 20,
  clickToRestart: true,
  autoStart: true,
  
  // Photo zoom configuration
  maxZoom: 1.5,
  minZoom: 1.0,
  zoomSensitivity: 0.8,
  parallaxIntensity: 0.4,
  blurIntensity: 5,
  layerCount: 3,
  photoUrls: [
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZGllbnQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA2NmNjO3N0b3Atb3BhY2l0eTowLjgiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iNTAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA5OWZmO3N0b3Atb3BhY2l0eTowLjYiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzAwY2NmZjtzdG9wLW9wYWNpdHk6MC44IiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9InVybCgjZ3JhZGllbnQpIiAvPgo8L3N2Zz4K',
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxyYWRpYWxHcmFkaWVudCBpZD0icmFkaWFsR3JhZGllbnQiIGN4PSI1MCUiIGN5PSI1MCUiIHI9IjUwJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM0ZWNkYzQ7c3RvcC1vcGFjaXR5OjAuNiIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwMDk5Y2M7c3RvcC1vcGFjaXR5OjAuOCIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA2NmZmO3N0b3Atb3BhY2l0eTowLjQiIC8+CiAgICA8L3JhZGlhbEdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0idXJsKCNyYWRpYWxHcmFkaWVudCkiIC8+Cjwvc3ZnPgo=',
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZGlhZ29uYWxHcmFkaWVudCIgeDE9IjAlIiB5MT0iMTAwJSIgeDI9IjEwMCUiIHkyPSIwJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNmZjZiNmI7c3RvcC1vcGFjaXR5OjAuNSIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMyZDFiNjk7c3RvcC1vcGFjaXR5OjAuNyIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMGEwYTBhO3N0b3Atb3BhY2l0eTowLjYiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0idXJsKCNkaWFnb25hbEdyYWRpZW50KSIgLz4KPC9zdmc+Cg=='
  ],
  fallbackGradients: [
    'linear-gradient(135deg, #00d4ff, #0099cc)',
    'radial-gradient(circle, #4ecdc4, #0099cc)',
    'linear-gradient(225deg, #ff6b6b, #2d1b69)'
  ],
  enableMouseParallax: true,
  mobileOptimizations: true,
  touchOptimizations: true,
  
  // Performance configuration
  performance: {
    useWillChange: true,
    scrollThrottle: 16,
    resizeThrottle: 250,
    reduceMotionSupport: true
  },
  
  // Responsive configuration
  responsive: {
    mobileZoomReduction: 0.7,
    mobileBlurReduction: 0.5,
    mobileParallaxReduction: 0.3,
    tabletBreakpoint: 768,
    mobileBreakpoint: 480
  }
};

const Animation06: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const textString = Array.isArray(text) ? text.join(' ') : text;
  const title = textString.split(' ')[0] || 'LIQUID';
  const subtitle = textString.split(' ').slice(1).join(' ') || 'DREAMS';
  
  const animationConfig = { ...defaultConfig, ...config };
  
  // Use the custom hook for liquid fill animation
  const {
    scrollProgress,
    fillHeight,
    isAnimating,
    startAnimation,
    stopAnimation,
    resetAnimation
  } = useAnimation06({
    config: animationConfig,
    isVisible,
    enableReducedMotion,
    onAnimationComplete
  });

  // Handle click to restart animation
  const handleClick = useCallback(() => {
    if (animationConfig.clickToRestart !== false && !isAnimating) {
      resetAnimation();
      setTimeout(() => {
        startAnimation();
      }, 100);
    }
  }, [animationConfig.clickToRestart, isAnimating, resetAnimation, startAnimation]);

  // Handle keyboard interaction
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }, [handleClick]);

  // Initialize component
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Render liquid text with outline and fill
  const renderLiquidText = (textContent: string, isSubtitle: boolean = false) => {
    const baseClass = isSubtitle ? styles.liquidSubtitle : styles.liquidText;
    const fillClass = isSubtitle ? styles.subtitleFill : '';
    
    return (
      <div className={baseClass}>
        {/* Text Outline */}
        <div className={styles.textOutline}>
          {textContent}
        </div>
        
        {/* Liquid Fill */}
        <div className={`${styles.liquidFill} ${fillClass} liquid-fill`}>
          <div className={styles.liquidContent}>
            {textContent}
          </div>
          
          {/* Wave layers for liquid effect */}
          <div className={`${styles.liquidWave} ${styles.wave1} liquid-wave`} />
          <div className={`${styles.liquidWave} ${styles.wave2} liquid-wave`} />
          <div className={`${styles.liquidWave} ${styles.wave3} liquid-wave`} />
        </div>
      </div>
    );
  };

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className} ${isLoaded ? styles.loaded : styles.loading}`} ref={containerRef}>
        <PhotoZoomBackground config={animationConfig} enableReducedMotion={true} />
        
        <div className={styles.textContainer}>
          {renderLiquidText(title)}
          {subtitle && renderLiquidText(subtitle, true)}
        </div>
        
        <div className={styles.spacerContent}>
          <div className={styles.demoSection}>
            <h2>Liquid Typography</h2>
            <p>
              Experience fluid motion with this liquid fill effect that responds to your scroll. 
              The background photo slowly zooms with a Ken Burns effect while the liquid fills the hollow typography.
            </p>
          </div>
          
          <div className={styles.demoSection}>
            <h2>Scroll-Driven Animation</h2>
            <p>
              As you scroll down the page, watch the liquid rise inside the text with realistic wave motion. 
              The background photo gradually zooms in to create depth and immersion.
            </p>
          </div>
          
          <div className={styles.demoSection}>
            <h2>Performance Optimized</h2>
            <p>
              Built with performance in mind, this animation uses CSS clip-path for the liquid effect 
              and optimized scroll handling to maintain smooth 60fps performance.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`${styles.container} ${className} ${isLoaded ? styles.loaded : styles.loading}`} 
      ref={containerRef}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Click to restart liquid fill animation"
    >
      <PhotoZoomBackground config={animationConfig} enableReducedMotion={enableReducedMotion} />
      
      <div className={styles.textContainer}>
        {renderLiquidText(title)}
        {subtitle && renderLiquidText(subtitle, true)}
      </div>
      
      {/* Scroll Indicator */}
      <div className={styles.scrollIndicator} style={{ opacity: scrollProgress > 0.5 ? 0 : 0.7 }}>
        <div className={styles.indicatorText}>Scroll to fill</div>
        <div className={styles.indicatorArrow}>↓</div>
      </div>
      
      {/* Spacer content to enable scrolling */}
      <div className={styles.spacerContent}>
        <div className={styles.demoSection}>
          <h2>Liquid Typography</h2>
          <p>
            Experience fluid motion with this liquid fill effect that responds to your scroll. 
            The background photo slowly zooms with a Ken Burns effect while the liquid fills the hollow typography.
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Scroll-Driven Animation</h2>
          <p>
            As you scroll down the page, watch the liquid rise inside the text with realistic wave motion. 
            The background photo gradually zooms in to create depth and immersion.
            Current fill level: {Math.round(fillHeight)}%
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Wave Physics</h2>
          <p>
            Multiple wave frequencies combine to create realistic liquid motion. 
            The waves distort the fill line to simulate natural fluid behavior.
            Scroll progress: {Math.round(scrollProgress * 100)}%
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Photo Parallax</h2>
          <p>
            The background features multiple photo layers that move at different speeds and scales. 
            This creates a Ken Burns effect that adds depth and visual interest to the animation.
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Performance Optimized</h2>
          <p>
            Built with performance in mind, this animation uses CSS clip-path for the liquid effect, 
            throttled scroll handling, and optimized CSS custom properties to maintain smooth 60fps performance.
            Animation status: {isAnimating ? 'Active' : 'Paused'}
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Accessibility</h2>
          <p>
            Supports reduced motion preferences, high contrast mode, and keyboard navigation. 
            The animation gracefully degrades for users who prefer minimal motion.
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Responsive Design</h2>
          <p>
            Optimized for all screen sizes with mobile-specific performance improvements. 
            Touch devices receive simplified animations to ensure smooth performance.
          </p>
        </div>
        
        <div className={styles.demoSection}>
          <h2>Interactive Elements</h2>
          <p>
            Click anywhere on the animation to reset and restart the liquid fill effect. 
            The animation responds to user interaction and provides visual feedback.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Animation06;