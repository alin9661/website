'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import styles from './Animation01.module.css';
import VideoParallaxBackground from './VideoParallaxBackground';

interface ScrambleConfig {
  scrambleChars: string;
  scrambleDuration: number;
  decodeDelay: number;
  charDecodeTime: number;
}

const defaultConfig: ScrambleConfig = {
  scrambleChars: '!@#$%^&*()[]{}|;:,.<>?~`',
  scrambleDuration: 2000,
  decodeDelay: 100,
  charDecodeTime: 300
};

const Animation01: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [scrambledText, setScrambledText] = useState('');
  const [charElements, setCharElements] = useState<Array<{
    char: string;
    isScrambling: boolean;
    isDecoded: boolean;
    originalChar: string;
  }>>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const scrambleIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const decodeTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  
  const scrambleConfig = { ...defaultConfig, ...config };
  const textString = Array.isArray(text) ? text.join(' ') : text;

  // Initialize character elements
  useEffect(() => {
    const chars = textString.split('').map((char, index) => ({
      char: char === ' ' ? '\u00A0' : char,
      originalChar: char === ' ' ? '\u00A0' : char,
      isScrambling: false,
      isDecoded: false
    }));
    setCharElements(chars);
  }, [textString]);

  // Scramble effect
  const startScrambling = useCallback(() => {
    if (scrambleIntervalRef.current) {
      clearInterval(scrambleIntervalRef.current);
    }

    setCharElements(prev => prev.map(item => ({
      ...item,
      isScrambling: item.originalChar.trim() !== '',
      isDecoded: false
    })));

    scrambleIntervalRef.current = setInterval(() => {
      setCharElements(prev => prev.map(item => {
        if (!item.isScrambling) return item;
        
        const randomChar = scrambleConfig.scrambleChars[
          Math.floor(Math.random() * scrambleConfig.scrambleChars.length)
        ];
        
        return {
          ...item,
          char: randomChar
        };
      }));
    }, 50);
  }, [scrambleConfig.scrambleChars]);

  // Decode characters one by one
  const startDecoding = useCallback(() => {
    if (scrambleIntervalRef.current) {
      clearInterval(scrambleIntervalRef.current);
    }

    // Clear any existing decode timeouts
    decodeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    decodeTimeoutsRef.current = [];

    charElements.forEach((_, index) => {
      const timeout = setTimeout(() => {
        setCharElements(prev => prev.map((item, i) => {
          if (i !== index) return item;
          
          return {
            ...item,
            char: item.originalChar,
            isScrambling: false,
            isDecoded: true
          };
        }));

        // Check if this is the last character
        if (index === charElements.length - 1) {
          setTimeout(() => {
            setIsAnimating(false);
            onAnimationComplete?.();
          }, scrambleConfig.charDecodeTime);
        }
      }, index * scrambleConfig.decodeDelay);

      decodeTimeoutsRef.current.push(timeout);
    });
  }, [charElements, scrambleConfig.decodeDelay, scrambleConfig.charDecodeTime, onAnimationComplete]);

  // Main animation sequence
  const startAnimation = useCallback(() => {
    if (isAnimating || enableReducedMotion) return;
    
    setIsAnimating(true);
    startScrambling();
    
    setTimeout(() => {
      startDecoding();
    }, scrambleConfig.scrambleDuration);
  }, [isAnimating, enableReducedMotion, startScrambling, startDecoding, scrambleConfig.scrambleDuration]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && config.autoStart !== false && charElements.length > 0) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, config.autoStart, startAnimation, charElements.length]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (scrambleIntervalRef.current) {
        clearInterval(scrambleIntervalRef.current);
      }
      decodeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  // Handle click to restart
  const handleClick = () => {
    if (config.clickToRestart !== false && !isAnimating) {
      startAnimation();
    }
  };

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <VideoParallaxBackground />
        <div className={styles.textContainer}>
          <div className={styles.scrambledText}>
            {textString}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`${styles.container} ${className}`} 
      ref={containerRef}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick();
        }
      }}
      aria-label="Click to restart animation"
    >
      <VideoParallaxBackground />
      
      <div className={styles.textContainer}>
        <div className={styles.scrambledText}>
          {charElements.map((item, index) => (
            <span
              key={index}
              className={`${styles.char} ${
                item.isScrambling ? styles.scrambling : ''
              } ${item.isDecoded ? styles.decoded : ''}`}
            >
              {item.char}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Animation01;