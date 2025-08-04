'use client';

import React, { forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation07Config, Animation07Ref, TimeOfDay, WeatherEffect } from './types';
import { useAnimation07 } from './hooks/useAnimation07';
import MountainBackground from './MountainBackground';
import styles from './Animation07.module.css';

const defaultConfig: Partial<Animation07Config> = {
  bounceTypes: ['bounce-1', 'bounce-2', 'bounce-3', 'bounce-4', 'bounce-5'],
  stochasticVariation: 0.5,
  clickBounceEnabled: true,
  hoverEffects: true,
  autoStart: true,
  bounceDuration: '2s',
  bounceHeight: '-20px',
  rippleEffect: true,
  waveEffects: ['left-to-right', 'right-to-left', 'center-out'],
  wordHighlight: true,
  parallaxIntensity: 0.3,
  fogOpacity: 1.0,
  mountainLayers: 3,
  fogLayers: 2,
  colorShiftEnabled: true,
  weatherEffects: ['rain', 'snow', 'mist'],
  timeOfDayModes: ['dawn', 'day', 'sunset', 'night'],
  interactiveMountains: true,
  scrollThrottle: 16,
  resizeThrottle: 250,
  reduceMotionSupport: true,
  mobileOptimizations: true,
  visibilityOptimization: true
};

interface Animation07Props extends AnimationComponentProps {
  config?: Animation07Config;
  subtitle?: string | string[];
}

const Animation07 = forwardRef<Animation07Ref, Animation07Props>(({
  text = 'MOUNTAIN POETRY',
  subtitle = 'Where Letters Dance with Nature',
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}, ref) => {
  const finalConfig = { ...defaultConfig, ...config };
  const mountainBackgroundRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    characters,
    isAnimating,
    scrollY,
    parallaxOffset,
    startAnimation,
    pauseAnimation,
    handleCharacterClick,
    handleCharacterHover,
    shuffleBounceTypes,
    highlightWord,
    createWaveEffect,
    config: bouncingConfig
  } = useAnimation07(text, finalConfig);

  // Convert subtitle to characters for animation
  const subtitleString = Array.isArray(subtitle) ? subtitle.join(' ') : subtitle;
  const {
    characters: subtitleCharacters,
    handleCharacterClick: handleSubtitleClick,
    handleCharacterHover: handleSubtitleHover
  } = useAnimation07(subtitleString, {
    ...finalConfig,
    autoStart: false, // Start subtitle animation after main text
    bounceDuration: '3s' // Slower animation for subtitle
  });

  // Set global bounce speed
  const setGlobalBounceSpeed = useCallback((multiplier: number) => {
    const newDuration = `calc(${finalConfig.bounceDuration} * ${multiplier})`;
    document.documentElement.style.setProperty('--bounce-duration', newDuration);
  }, [finalConfig.bounceDuration]);

  // Set time of day
  const setTimeOfDay = useCallback((timeOfDay: TimeOfDay['name']) => {
    if (containerRef.current) {
      // Remove existing time of day classes
      containerRef.current.classList.remove(styles.dawn, styles.day, styles.sunset, styles.night);
      // Add new time of day class
      if (styles[timeOfDay]) {
        containerRef.current.classList.add(styles[timeOfDay]);
      }
    }
  }, []);

  // Add weather effect
  const addWeatherEffect = useCallback((weather: WeatherEffect['type']) => {
    if (containerRef.current && styles[weather]) {
      containerRef.current.classList.add(styles[weather]);
    }
  }, []);

  // Remove weather effects
  const removeWeatherEffects = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.classList.remove(styles.rain, styles.snow, styles.mist);
    }
  }, []);

  // Get performance metrics
  const getPerformanceMetrics = useCallback(() => {
    return {
      isAnimating,
      characterCount: characters.length + subtitleCharacters.length,
      scrollPosition: scrollY,
      parallaxOffset,
      config: finalConfig
    };
  }, [isAnimating, characters.length, subtitleCharacters.length, scrollY, parallaxOffset, finalConfig]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    startAnimation,
    pauseAnimation,
    shuffleBounceTypes,
    setGlobalBounceSpeed,
    highlightWord,
    createWaveEffect,
    setTimeOfDay,
    addWeatherEffect,
    removeWeatherEffects,
    getPerformanceMetrics,
    isAnimating
  }), [
    startAnimation,
    pauseAnimation,
    shuffleBounceTypes,
    setGlobalBounceSpeed,
    highlightWord,
    createWaveEffect,
    setTimeOfDay,
    addWeatherEffect,
    removeWeatherEffects,
    getPerformanceMetrics,
    isAnimating
  ]);

  // Split text into renderable elements
  const renderCharacters = useCallback((textString: string, charArray: typeof characters, isSubtitle = false) => {
    let charIndex = 0;
    const elements = [];
    
    for (let i = 0; i < textString.length; i++) {
      const char = textString[i];
      
      if (char === ' ') {
        elements.push(
          <span key={`space-${i}`} className={styles.space}>
            {' '}
          </span>
        );
      } else {
        const characterData = charArray[charIndex];
        if (characterData) {
          elements.push(
            <motion.span
              key={`char-${charIndex}`}
              className={`${styles.char} ${
                characterData.bounceType ? styles[characterData.bounceType] : ''
              } ${characterData.isClicked ? styles.clicked : ''} ${
                isSubtitle ? styles.subtitleChar : ''
              }`}
              style={{
                '--stochastic-delay': `${characterData.delay}s`,
                '--bounce-duration': bouncingConfig.bounceDuration,
                '--bounce-height': bouncingConfig.bounceHeight,
                animationPlayState: isAnimating ? 'running' : 'paused',
                animationDuration: characterData.isHovered 
                  ? `calc(${bouncingConfig.bounceDuration} * 0.5)` 
                  : bouncingConfig.bounceDuration
              }}
              onClick={() => isSubtitle ? handleSubtitleClick(charIndex) : handleCharacterClick(charIndex)}
              onMouseEnter={() => isSubtitle ? handleSubtitleHover(charIndex, true) : handleCharacterHover(charIndex, true)}
              onMouseLeave={() => isSubtitle ? handleSubtitleHover(charIndex, false) : handleCharacterHover(charIndex, false)}
              whileHover={finalConfig.hoverEffects ? {
                color: '#ffd700',
                textShadow: '0 0 20px rgba(255, 215, 0, 0.6)',
                transition: { duration: 0.3 }
              } : undefined}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                delay: charIndex * 0.05,
                duration: 0.6,
                ease: "easeOut"
              }}
              tabIndex={finalConfig.clickBounceEnabled ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  isSubtitle ? handleSubtitleClick(charIndex) : handleCharacterClick(charIndex);
                }
              }}
              role={finalConfig.clickBounceEnabled ? "button" : undefined}
              aria-label={finalConfig.clickBounceEnabled ? `Click to bounce character ${char}` : undefined}
            >
              {char}
            </motion.span>
          );
        }
        charIndex++;
      }
    }
    
    return elements;
  }, [
    bouncingConfig.bounceDuration,
    bouncingConfig.bounceHeight,
    isAnimating,
    finalConfig.hoverEffects,
    finalConfig.clickBounceEnabled,
    handleCharacterClick,
    handleCharacterHover,
    handleSubtitleClick,
    handleSubtitleHover
  ]);

  // Handle click to restart animation
  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    // Only restart if clicking on container, not on characters
    if (e.target === e.currentTarget && !isAnimating) {
      startAnimation();
    }
  }, [isAnimating, startAnimation]);

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div ref={containerRef} className={`${styles.container} ${className}`}>
        <MountainBackground 
          config={finalConfig}
          scrollY={0}
          parallaxOffset={{ x: 0, y: 0 }}
        />
        <div className={styles.content}>
          <div className={styles.textContainer}>
            <div className={styles.bouncingText}>
              {Array.isArray(text) ? text.join(' ') : text}
            </div>
            <div className={styles.bouncingSubtitle}>
              {subtitleString}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      ref={containerRef}
      className={`${styles.container} ${className}`}
      onClick={handleContainerClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0.3 }}
      transition={{ duration: 0.5 }}
      role="application"
      aria-label="Interactive bouncing text animation with mountain background"
    >
      <MountainBackground 
        config={finalConfig}
        scrollY={scrollY}
        parallaxOffset={parallaxOffset}
      />
      
      <motion.main className={styles.content}>
        <div className={styles.textContainer}>
          <motion.h1 
            className={styles.bouncingText}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
          >
            {renderCharacters(Array.isArray(text) ? text.join(' ') : text, characters)}
          </motion.h1>
          
          <motion.p 
            className={styles.bouncingSubtitle}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
          >
            {renderCharacters(subtitleString, subtitleCharacters, true)}
          </motion.p>
        </div>
      </motion.main>
    </motion.div>
  );
});

Animation07.displayName = 'Animation07';

export default Animation07;