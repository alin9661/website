'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { BouncingCharactersConfig, CharacterState, StochasticBounce } from '../types';

const defaultConfig: Required<BouncingCharactersConfig> = {
  bounceTypes: ['bounce-1', 'bounce-2', 'bounce-3', 'bounce-4', 'bounce-5'],
  stochasticVariation: 0.5,
  clickBounceEnabled: true,
  hoverEffects: true,
  autoStart: true,
  bounceDuration: '2s',
  bounceHeight: '-20px',
  rippleEffect: true,
  waveEffects: ['left-to-right', 'right-to-left', 'center-out'],
  wordHighlight: true
};

export function useAnimation07(
  text: string | string[],
  config: BouncingCharactersConfig = {}
) {
  const finalConfig = { ...defaultConfig, ...config };
  const textString = Array.isArray(text) ? text.join(' ') : text;
  
  const [isAnimating, setIsAnimating] = useState(false);
  const [characters, setCharacters] = useState<CharacterState[]>([]);
  const [scrollY, setScrollY] = useState(0);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  
  const animationFrameRef = useRef<number | null>(null);
  const lastScrollTimeRef = useRef(0);
  const visibilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize characters from text
  useEffect(() => {
    const chars: CharacterState[] = [];
    let charIndex = 0;
    
    for (let i = 0; i < textString.length; i++) {
      const char = textString[i];
      
      if (char !== ' ') {
        chars.push({
          char,
          originalChar: char,
          bounceType: '',
          delay: 0,
          isHovered: false,
          isClicked: false,
          index: charIndex
        });
        charIndex++;
      }
    }
    
    setCharacters(chars);
  }, [textString]);

  // Assign stochastic bounces to characters
  const assignStochasticBounces = useCallback(() => {
    setCharacters(prev => prev.map((char, index) => {
      // Assign random bounce type
      const bounceType = finalConfig.bounceTypes[
        Math.floor(Math.random() * finalConfig.bounceTypes.length)
      ];
      
      // Calculate stochastic delay
      const baseDelay = index * 0.1; // Base sequential delay
      const randomVariation = (Math.random() - 0.5) * finalConfig.stochasticVariation;
      const delay = Math.max(0, baseDelay + randomVariation);
      
      return {
        ...char,
        bounceType,
        delay
      };
    }));
  }, [finalConfig.bounceTypes, finalConfig.stochasticVariation]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    assignStochasticBounces();
  }, [isAnimating, assignStochasticBounces]);

  // Pause animation
  const pauseAnimation = useCallback(() => {
    setIsAnimating(false);
  }, []);

  // Handle character click
  const handleCharacterClick = useCallback((index: number) => {
    if (!finalConfig.clickBounceEnabled) return;
    
    setCharacters(prev => prev.map((char, i) => {
      if (i === index) {
        return { ...char, isClicked: true };
      }
      return char;
    }));
    
    // Remove click effect after animation
    setTimeout(() => {
      setCharacters(prev => prev.map((char, i) => {
        if (i === index) {
          return { ...char, isClicked: false };
        }
        return char;
      }));
    }, 600);

    // Create ripple effect to nearby characters
    if (finalConfig.rippleEffect) {
      createRippleEffect(index);
    }
  }, [finalConfig.clickBounceEnabled, finalConfig.rippleEffect]);

  // Handle character hover
  const handleCharacterHover = useCallback((index: number, isEntering: boolean) => {
    if (!finalConfig.hoverEffects) return;
    
    setCharacters(prev => prev.map((char, i) => {
      if (i === index) {
        return { ...char, isHovered: isEntering };
      }
      return char;
    }));
  }, [finalConfig.hoverEffects]);

  // Create ripple effect
  const createRippleEffect = useCallback((clickedIndex: number) => {
    characters.forEach((_, index) => {
      const distance = Math.abs(index - clickedIndex);
      
      if (distance > 0 && distance <= 3) {
        const delay = distance * 100; // 100ms per character distance
        
        setTimeout(() => {
          setCharacters(prev => prev.map((char, i) => {
            if (i === index) {
              return { ...char, isClicked: true };
            }
            return char;
          }));
          
          setTimeout(() => {
            setCharacters(prev => prev.map((char, i) => {
              if (i === index) {
                return { ...char, isClicked: false };
              }
              return char;
            }));
          }, 600);
        }, delay);
      }
    });
  }, [characters]);

  // Shuffle bounce types
  const shuffleBounceTypes = useCallback(() => {
    assignStochasticBounces();
  }, [assignStochasticBounces]);

  // Highlight word
  const highlightWord = useCallback((wordIndex: number) => {
    // This would need more complex logic to identify word boundaries
    // For now, we'll just highlight a range of characters
    const wordsArray = textString.split(' ');
    let charStartIndex = 0;
    
    for (let i = 0; i < wordIndex && i < wordsArray.length; i++) {
      charStartIndex += wordsArray[i].length + 1; // +1 for space
    }
    
    const wordLength = wordsArray[wordIndex]?.length || 0;
    
    // Highlight characters in the word
    for (let i = 0; i < wordLength; i++) {
      const charIndex = charStartIndex + i;
      setTimeout(() => {
        handleCharacterClick(charIndex);
      }, i * 100);
    }
  }, [textString, handleCharacterClick]);

  // Create wave effect
  const createWaveEffect = useCallback((direction: 'left-to-right' | 'right-to-left' | 'center-out' = 'left-to-right') => {
    const delay = 50; // milliseconds between characters
    let characterOrder = [...characters];
    
    if (direction === 'right-to-left') {
      characterOrder.reverse();
    } else if (direction === 'center-out') {
      const mid = Math.floor(characters.length / 2);
      const leftHalf = characters.slice(0, mid).reverse();
      const rightHalf = characters.slice(mid);
      characterOrder = [];
      
      for (let i = 0; i < Math.max(leftHalf.length, rightHalf.length); i++) {
        if (i < leftHalf.length) characterOrder.push(leftHalf[i]);
        if (i < rightHalf.length) characterOrder.push(rightHalf[i]);
      }
    }
    
    characterOrder.forEach((char, orderIndex) => {
      const actualIndex = characters.findIndex(c => c.index === char.index);
      setTimeout(() => {
        handleCharacterClick(actualIndex);
      }, orderIndex * delay);
    });
  }, [characters, handleCharacterClick]);

  // Handle scroll for parallax
  const handleScroll = useCallback(() => {
    const currentScrollY = window.pageYOffset;
    setScrollY(currentScrollY);
    
    // Calculate parallax offset
    const parallaxIntensity = 0.3;
    setParallaxOffset({
      x: currentScrollY * parallaxIntensity * 0.5,
      y: currentScrollY * parallaxIntensity
    });
    
    lastScrollTimeRef.current = performance.now();
  }, []);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      pauseAnimation();
    } else if (finalConfig.autoStart && !isAnimating) {
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
      visibilityTimeoutRef.current = setTimeout(() => {
        startAnimation();
      }, 500);
    }
  }, [finalConfig.autoStart, isAnimating, pauseAnimation, startAnimation]);

  // Setup event listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Scroll listener for parallax
    const throttledScroll = throttle(handleScroll, 16);
    window.addEventListener('scroll', throttledScroll, { passive: true });
    
    // Visibility change listener
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Reduced motion support
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotion = (e: MediaQueryListEvent) => {
      if (e.matches) {
        pauseAnimation();
      } else if (finalConfig.autoStart) {
        startAnimation();
      }
    };
    
    prefersReducedMotion.addEventListener('change', handleReducedMotion);
    
    return () => {
      window.removeEventListener('scroll', throttledScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      prefersReducedMotion.removeEventListener('change', handleReducedMotion);
      
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
    };
  }, [handleScroll, handleVisibilityChange, finalConfig.autoStart, pauseAnimation, startAnimation]);

  // Auto-start animation
  useEffect(() => {
    if (finalConfig.autoStart && characters.length > 0 && !isAnimating) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [finalConfig.autoStart, characters.length, isAnimating, startAnimation]);

  // Utility function for throttling
  function throttle<T extends (...args: any[]) => any>(func: T, limit: number): T {
    let inThrottle: boolean;
    return function(this: any, ...args: any[]) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    } as T;
  }

  return {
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
    config: finalConfig
  };
}