'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation05Config } from './types';
import { useAnimation05 } from './hooks/useAnimation05';
import IsometricCityscapeBackground from './IsometricCityscapeBackground';
import styles from './Animation05.module.css';

const defaultConfig: Animation05Config = {
  glowColors: ['#00ffff', '#ff006f', '#ffff00', '#00ff00', '#ff4500'],
  pulseSpeed: 2000,
  flickerChance: 0.05,
  intensityRange: [0.8, 1.4],
  colorChangeInterval: 8000,
  glowSpread: [5, 10, 20, 40, 80],
  autoStart: true,
  clickToRestart: true,
  parallaxIntensity: 0.3,
  scrollThrottle: 16,
  buildingMovementSpeed: 0.5,
  colorShiftSpeed: 0.002,
  depthLayers: 3,
  buildingCount: 8,
  mouseParallax: true,
  scrollParallax: true
};

const defaultText = {
  main: "NEON DREAMS",
  subtitle: "Cyberpunk Developer Portfolio"
};

const Animation05: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const neonTextRef = useRef<HTMLHeadingElement>(null);
  const [isFlickering, setIsFlickering] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Parse text input
  const textContent = React.useMemo(() => {
    if (Array.isArray(text)) {
      return {
        main: text[0] || defaultText.main,
        subtitle: text[1] || defaultText.subtitle
      };
    } else if (typeof text === 'string') {
      return {
        main: text,
        subtitle: defaultText.subtitle
      };
    }
    
    return defaultText;
  }, [text]);

  const animation05Config = { ...defaultConfig, ...config };

  // Use the animation hook
  const {
    neonState,
    startAnimation,
    stopAnimation,
    resetAnimation,
    changeColors,
    triggerFlicker,
    currentColor,
    isAnimating
  } = useAnimation05({
    config: animation05Config,
    isVisible,
    enableReducedMotion,
    onAnimationComplete: useCallback(() => {
      // Handle flicker trigger from hook
      performFlicker();
      onAnimationComplete?.();
    }, [onAnimationComplete])
  });

  // Remove loading state after mount
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Flicker effect implementation
  const performFlicker = useCallback(() => {
    if (!neonTextRef.current || isFlickering) return;
    
    setIsFlickering(true);
    const element = neonTextRef.current;
    
    // Quick flicker sequence
    const flickerSequence = [0.3, 1, 0.7, 1, 0.5, 1];
    let index = 0;
    
    const flickerStep = () => {
      if (index < flickerSequence.length && element) {
        element.style.opacity = flickerSequence[index].toString();
        index++;
        setTimeout(flickerStep, 50);
      } else {
        if (element) {
          element.style.opacity = '1';
        }
        setIsFlickering(false);
      }
    };
    
    flickerStep();
  }, [isFlickering]);

  // Handle click on text
  const handleTextClick = useCallback(() => {
    if (animation05Config.clickToRestart && !isAnimating) {
      resetAnimation();
    } else if (isAnimating) {
      // Change colors on click during animation
      changeColors();
    }
  }, [animation05Config.clickToRestart, isAnimating, resetAnimation, changeColors]);

  // Handle keyboard interactions
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (enableReducedMotion) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        handleTextClick();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        performFlicker();
        break;
      case 'c':
      case 'C':
        e.preventDefault();
        changeColors();
        break;
      case 'r':
      case 'R':
        e.preventDefault();
        resetAnimation();
        break;
    }
  }, [enableReducedMotion, handleTextClick, performFlicker, changeColors, resetAnimation]);

  // Update dynamic glow intensity
  useEffect(() => {
    if (neonTextRef.current && !enableReducedMotion) {
      const element = neonTextRef.current;
      const intensity = neonState.glowIntensity;
      
      // Update text shadow intensity based on current glow intensity
      const spreadMultiplier = intensity;
      const textShadow = animation05Config.glowSpread
        .map(spread => `0 0 ${spread * spreadMultiplier}px ${currentColor}`)
        .join(', ');
      
      element.style.textShadow = textShadow;
      element.style.filter = `brightness(${intensity}) saturate(${1 + (intensity - 1) * 0.5})`;
    }
  }, [neonState.glowIntensity, currentColor, animation05Config.glowSpread, enableReducedMotion]);

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <IsometricCityscapeBackground 
          config={animation05Config} 
          enableReducedMotion={enableReducedMotion}
        />
        <div className={styles.content}>
          <div className={styles.textContainer}>
            <h1 className={styles.neonText} data-text={textContent.main}>
              {textContent.main}
            </h1>
            <p className={styles.neonSubtitle} data-text={textContent.subtitle}>
              {textContent.subtitle}
            </p>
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
      aria-label="Neon Glow Animation with Isometric Cityscape"
    >
      <IsometricCityscapeBackground 
        config={animation05Config} 
        enableReducedMotion={enableReducedMotion}
      />
      
      <div className={styles.content}>
        <div className={styles.textContainer}>
          <h1 
            ref={neonTextRef}
            className={`${styles.neonText} ${
              animation05Config.clickToRestart ? styles.clickable : ''
            } ${isFlickering ? styles.flickering : ''} ${
              isAnimating ? styles.glowing : ''
            } ${!isLoading ? styles.colorShift : ''}`}
            data-text={textContent.main}
            onClick={handleTextClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTextClick();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`Neon text: ${textContent.main}. ${
              animation05Config.clickToRestart 
                ? 'Click to restart animation or change colors' 
                : 'Interactive neon text'
            }`}
          >
            {textContent.main}
          </h1>
          
          <p 
            className={`${styles.neonSubtitle} ${!isLoading ? styles.colorShift : ''}`}
            data-text={textContent.subtitle}
            aria-label={`Subtitle: ${textContent.subtitle}`}
          >
            {textContent.subtitle}
          </p>
        </div>
        
        {/* Interactive hints */}
        <div 
          style={{
            position: 'absolute',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '0.8rem',
            opacity: 0.6,
            textAlign: 'center',
            color: currentColor,
            textShadow: `0 0 5px ${currentColor}`,
            pointerEvents: 'none'
          }}
          aria-hidden="true"
        >
          {isAnimating ? (
            <>
              Click to change colors • F for flicker • R to restart
            </>
          ) : (
            animation05Config.clickToRestart && 'Click to start animation'
          )}
        </div>
      </div>
    </div>
  );
};

export default Animation05;