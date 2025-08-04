'use client';

import React, { useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation03Config } from './types';
import { useAnimation03 } from './hooks/useAnimation03';
import StarfieldBackground from './StarfieldBackground';
import styles from './Animation03.module.css';

const defaultPhrases = [
  "INNOVATE",
  "EXPLORE", 
  "CREATE",
  "DISCOVER",
  "IMAGINE",
  "DESIGN",
  "INSPIRE",
  "EVOLVE"
];

const defaultConfig: Animation03Config = {
  morphDuration: 2000,
  autoPlay: true,
  cycleInterval: 3000,
  easing: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  fontSize: 120,
  fontFamily: 'Arial Black, sans-serif',
  letterSpacing: 20,
  clickToRestart: true,
  keyboardControls: true,
  starCount: 800,
  starLayers: 3,
  starSizes: [0.5, 1, 1.5, 2],
  colors: ['#ffffff', '#b3d9ff', '#ffffcc', '#ffb3ba'],
  twinkleSpeed: 0.02,
  driftSpeed: 0.1,
  useWebGL: true,
  enableShootingStars: true,
  shootingStarInterval: 8000,
  mouseParallax: true,
  nebulaEnabled: true,
  nebulaColors: [
    'rgba(138, 43, 226, 0.1)',
    'rgba(30, 144, 255, 0.1)',
    'rgba(255, 255, 255, 0.02)'
  ],
  nebulaRotationSpeed: 60
};

const Animation03: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  
  // Parse text input to create phrases array
  const phrases = useMemo(() => {
    if (Array.isArray(text)) {
      return text.filter(phrase => phrase.trim().length > 0);
    } else if (typeof text === 'string' && text.trim()) {
      return [text.trim()];
    }
    return defaultPhrases;
  }, [text]);

  const animation03Config: Animation03Config = { ...defaultConfig, ...config };

  // Use the animation hook
  const {
    morphingState,
    currentPath,
    startMorphing,
    stopMorphing,
    nextPhrase,
    previousPhrase,
    resetAnimation,
    morphToPhrase
  } = useAnimation03({
    phrases,
    config: animation03Config,
    isVisible,
    enableReducedMotion,
    onAnimationComplete
  });

  // Handle manual controls
  const handlePlayPause = useCallback(() => {
    if (morphingState.isPlaying) {
      stopMorphing();
    } else {
      startMorphing();
    }
  }, [morphingState.isPlaying, startMorphing, stopMorphing]);

  const handleRestart = useCallback(() => {
    resetAnimation();
    if (animation03Config.autoPlay) {
      setTimeout(() => startMorphing(), 100);
    }
  }, [resetAnimation, startMorphing, animation03Config.autoPlay]);

  const handleTextClick = useCallback(() => {
    if (animation03Config.clickToRestart && !morphingState.isMorphing) {
      handleRestart();
    }
  }, [animation03Config.clickToRestart, morphingState.isMorphing, handleRestart]);

  // Handle keyboard controls
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (enableReducedMotion) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        handlePlayPause();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextPhrase();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        previousPhrase();
        break;
      case 'r':
      case 'R':
        e.preventDefault();
        handleRestart();
        break;
    }
  }, [enableReducedMotion, handlePlayPause, nextPhrase, previousPhrase, handleRestart]);

  // Get current phrase for accessibility
  const currentPhrase = phrases[morphingState.currentIndex] || phrases[0] || 'Loading...';

  // Motion variants for smooth transitions
  const svgVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.9,
      rotateX: -15
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      rotateX: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    },
    morphing: {
      scale: [1, 1.02, 1],
      transition: {
        duration: animation03Config.morphDuration! / 1000,
        ease: "easeInOut"
      }
    }
  };

  const pathVariants = {
    morphing: {
      filter: [
        "drop-shadow(0 0 20px rgba(102, 126, 234, 0.6))",
        "drop-shadow(0 0 40px rgba(102, 126, 234, 0.8))",
        "drop-shadow(0 0 20px rgba(102, 126, 234, 0.6))"
      ],
      transition: {
        duration: animation03Config.morphDuration! / 1000,
        ease: "easeInOut"
      }
    }
  };

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <StarfieldBackground config={animation03Config} />
        <div className={styles.textContainer}>
          <div className={styles.staticText}>
            {currentPhrase}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`${styles.container} ${className}`} 
      ref={containerRef}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="application"
      aria-label="Morphing Text Animation with Starfield Background"
    >
      <StarfieldBackground config={animation03Config} />
      
      <motion.section 
        className={styles.textMorphingSection}
        initial="hidden"
        animate="visible"
        variants={svgVariants}
        aria-label="Text Morphing Animation"
      >
        <motion.svg
          ref={svgRef}
          className={styles.morphingSvg}
          viewBox="0 0 1000 300"
          xmlns="http://www.w3.org/2000/svg"
          onClick={handleTextClick}
          role="button"
          tabIndex={0}
          aria-label={`Current text: ${currentPhrase}. Click to restart animation.`}
          animate={morphingState.isMorphing ? "morphing" : "visible"}
          variants={svgVariants}
        >
          <defs>
            {/* Gradient definitions for text fill */}
            <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#667eea', stopOpacity: 1}} />
              <stop offset="50%" style={{stopColor: '#764ba2', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#f093fb', stopOpacity: 1}} />
            </linearGradient>
            
            {/* Enhanced glow filter for text */}
            <filter id="textGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feColorMatrix
                in="coloredBlur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
              />
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            
            {/* Pulsing animation filter */}
            <filter id="pulseGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
              <feColorMatrix
                in="coloredBlur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.8 0"
              />
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Main morphing text path */}
          <motion.path
            className={styles.morphingText}
            d={currentPath}
            fill="url(#textGradient)"
            filter={morphingState.isMorphing ? "url(#pulseGlow)" : "url(#textGlow)"}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="1"
            variants={pathVariants}
            animate={morphingState.isMorphing ? "morphing" : undefined}
          />
        </motion.svg>
        
        {/* Hidden text content for accessibility */}
        <div 
          className={styles.textQueue} 
          aria-live="polite" 
          aria-atomic="true"
          role="status"
        >
          <span className={styles.currentText}>{currentPhrase}</span>
        </div>
      </motion.section>
      
      {/* Control Panel */}
      <motion.div 
        className={styles.controlPanel}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <button 
          className={styles.controlBtn}
          onClick={previousPhrase}
          disabled={morphingState.isMorphing}
          aria-label="Previous phrase"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        
        <button 
          className={`${styles.controlBtn} ${styles.playPauseBtn}`}
          onClick={handlePlayPause}
          disabled={morphingState.isMorphing}
          aria-label={morphingState.isPlaying ? "Pause animation" : "Play animation"}
        >
          {morphingState.isPlaying ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="6" y="4" width="4" height="16"></rect>
              <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          )}
        </button>
        
        <button 
          className={styles.controlBtn}
          onClick={nextPhrase}
          disabled={morphingState.isMorphing}
          aria-label="Next phrase"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </motion.div>

      {/* Status indicator */}
      <div className={styles.statusIndicator}>
        <span className={`${styles.statusDot} ${morphingState.isPlaying ? styles.playing : styles.paused}`}></span>
        <span className={styles.statusText}>
          {morphingState.isMorphing ? 'Morphing...' : 
           morphingState.isPlaying ? 'Playing' : 'Paused'}
        </span>
      </div>
      
      {/* Progress indicator */}
      <div className={styles.progressContainer}>
        <div className={styles.progressTrack}>
          {phrases.map((_, index) => (
            <button
              key={index}
              className={`${styles.progressDot} ${
                index === morphingState.currentIndex ? styles.active : ''
              }`}
              onClick={() => morphToPhrase(index)}
              disabled={morphingState.isMorphing}
              aria-label={`Go to phrase ${index + 1}: ${phrases[index]}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Animation03;