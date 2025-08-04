'use client';

import React, { useState, useRef, useCallback } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation02Config, TextPair } from './types';
import { useAnimation02 } from './hooks/useAnimation02';
import LayeredSVGBackground from './LayeredSVGBackground';
import styles from './Animation02.module.css';

const defaultTextPairs: TextPair[] = [
  { front: "CREATIVE", back: "DEVELOPER" },
  { front: "PORTFOLIO", back: "SHOWCASE" },
  { front: "Interactive", back: "Experience" }
];

const defaultConfig: Animation02Config = {
  flipDuration: 800,
  staggerDelay: 300,
  autoStart: true,
  clickToRestart: true,
  cycleInterval: 4000,
  easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  perspectiveDistance: 1000,
  parallaxIntensity: 0.3,
  mouseParallax: true,
  scrollParallax: true,
  layerSpeeds: {
    background: 0.2,
    midground: 0.5,
    foreground: 0.8,
    accents: 1.2
  }
};

const Animation02: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const perspectiveRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Parse text input to create text pairs
  const textPairs = React.useMemo(() => {
    if (Array.isArray(text)) {
      // If text is an array, use it to create pairs or use defaults
      if (text.length >= 6) {
        return [
          { front: text[0], back: text[1] },
          { front: text[2], back: text[3] },
          { front: text[4], back: text[5] }
        ];
      }
    } else if (typeof text === 'string') {
      // If single string, create variations
      return [
        { front: text, back: text.toUpperCase() },
        { front: "INTERACTIVE", back: "EXPERIENCE" },
        { front: "CREATIVE", back: "DEVELOPER" }
      ];
    }
    
    return defaultTextPairs;
  }, [text]);

  const animation02Config = { ...defaultConfig, ...config };

  // Use the animation hook
  const {
    flipState,
    resetAnimation,
    nextCycle,
    previousCycle
  } = useAnimation02({
    textPairs,
    config: animation02Config,
    isVisible,
    enableReducedMotion,
    onAnimationComplete
  });

  // Remove loading state after mount
  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Add ripple effect for visual feedback
  const addRippleEffect = useCallback((index: number) => {
    const textElement = containerRef.current?.querySelector(`[data-index="${index}"]`) as HTMLElement;
    if (!textElement) return;

    const ripple = document.createElement('div');
    ripple.className = styles.flipRipple;
    
    textElement.style.position = 'relative';
    textElement.appendChild(ripple);

    // Remove ripple after animation
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 600);
  }, []);

  // Handle click on text elements
  const handleTextClick = useCallback((index: number) => {
    if (!flipState.isAnimating && animation02Config.clickToRestart) {
      // Create ripple effect
      addRippleEffect(index);
    }
  }, [flipState.isAnimating, animation02Config.clickToRestart, addRippleEffect]);

  // Handle restart button click
  const handleRestartClick = useCallback(() => {
    if (animation02Config.clickToRestart && !flipState.isAnimating) {
      resetAnimation();
    }
  }, [animation02Config.clickToRestart, flipState.isAnimating, resetAnimation]);

  // Handle keyboard controls
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (enableReducedMotion) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        handleRestartClick();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextCycle();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        previousCycle();
        break;
    }
  }, [enableReducedMotion, handleRestartClick, nextCycle, previousCycle]);

  // Update CSS custom properties
  React.useEffect(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      container.style.setProperty('--flip-duration', `${animation02Config.flipDuration}ms`);
      container.style.setProperty('--flip-delay-base', `${animation02Config.staggerDelay}ms`);
      container.style.setProperty('--perspective-distance', `${animation02Config.perspectiveDistance}px`);
    }
  }, [animation02Config.flipDuration, animation02Config.staggerDelay, animation02Config.perspectiveDistance]);

  // Dynamic perspective origin based on text position
  const updatePerspectiveOrigin = useCallback((element: HTMLElement) => {
    if (!perspectiveRef.current) return;

    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    const originX = (centerX / viewportWidth) * 100;
    const originY = (centerY / viewportHeight) * 100;
    
    perspectiveRef.current.style.perspectiveOrigin = `${originX}% ${originY}%`;
  }, []);

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <LayeredSVGBackground config={animation02Config} />
        <div className={styles.perspectiveWrapper} ref={perspectiveRef}>
          <section className={styles.textAnimationSection} aria-label="Text Content">
            {flipState.textPairs.map((pair, index) => (
              <div 
                key={index} 
                className={`${styles.flipTextContainer} ${
                  index === 1 ? styles.secondary : index === 2 ? styles.tertiary : ''
                }`}
              >
                <div className={`${styles.flipText} ${index === 2 ? styles.subtitle : ''}`}>
                  {pair.front}
                </div>
              </div>
            ))}
          </section>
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
      aria-label="3D Flip Text Animation"
    >
      <LayeredSVGBackground config={animation02Config} />
      
      <div className={styles.perspectiveWrapper} ref={perspectiveRef}>
        <section className={styles.textAnimationSection} aria-label="3D Flip Text Animation">
          {flipState.textPairs.map((pair, index) => (
            <div 
              key={index} 
              className={`${styles.flipTextContainer} ${
                index === 1 ? styles.secondary : index === 2 ? styles.tertiary : ''
              }`}
            >
              <div 
                className={`${styles.flipText} ${
                  index === 2 ? styles.subtitle : ''
                } ${isLoading ? styles.loading : styles.loaded} ${
                  flipState.isFlipping ? styles.flipping : ''
                } ${!isLoading ? styles.initialLoad : ''}`}
                data-index={index}
                onClick={() => handleTextClick(index)}
                onMouseEnter={(e) => updatePerspectiveOrigin(e.currentTarget)}
                role="button"
                tabIndex={0}
                aria-label={`Flip text: ${pair.front} to ${pair.back}`}
              >
                <span className={`${styles.textLayer} ${styles.front}`}>
                  {pair.front}
                </span>
                <span className={`${styles.textLayer} ${styles.back}`}>
                  {pair.back}
                </span>
              </div>
            </div>
          ))}
          
          <button 
            className={styles.restartBtn}
            onClick={handleRestartClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleRestartClick();
              }
            }}
            aria-label="Restart animation"
            disabled={flipState.isAnimating}
          >
            {flipState.isAnimating ? 'Animating...' : 'Click to restart'}
          </button>
        </section>
      </div>
    </div>
  );
};

export default Animation02;