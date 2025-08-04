import { useState, useEffect, useRef, useCallback } from 'react';
import { CharacterState, ScrambleConfig } from '../types';

interface UseAnimation01Props {
  text: string;
  config: ScrambleConfig;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationComplete?: () => void;
}

export const useAnimation01 = ({
  text,
  config,
  isVisible,
  enableReducedMotion,
  onAnimationComplete
}: UseAnimation01Props) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [charElements, setCharElements] = useState<CharacterState[]>([]);
  
  const scrambleIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const decodeTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const defaultConfig = {
    scrambleChars: '!@#$%^&*()[]{}|;:,.<>?~`',
    scrambleDuration: 2000,
    decodeDelay: 100,
    charDecodeTime: 300,
    autoStart: true,
    clickToRestart: true,
    ...config
  };

  // Initialize character elements
  useEffect(() => {
    const chars = text.split('').map((char) => ({
      char: char === ' ' ? '\u00A0' : char,
      originalChar: char === ' ' ? '\u00A0' : char,
      isScrambling: false,
      isDecoded: false
    }));
    setCharElements(chars);
  }, [text]);

  // Start scrambling effect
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
        
        const randomChar = defaultConfig.scrambleChars[
          Math.floor(Math.random() * defaultConfig.scrambleChars.length)
        ];
        
        return {
          ...item,
          char: randomChar
        };
      }));
    }, 50);
  }, [defaultConfig.scrambleChars]);

  // Start decoding characters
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
          }, defaultConfig.charDecodeTime);
        }
      }, index * defaultConfig.decodeDelay);

      decodeTimeoutsRef.current.push(timeout);
    });
  }, [charElements, defaultConfig.decodeDelay, defaultConfig.charDecodeTime, onAnimationComplete]);

  // Main animation sequence
  const startAnimation = useCallback(() => {
    if (isAnimating || enableReducedMotion) return;
    
    setIsAnimating(true);
    startScrambling();
    
    setTimeout(() => {
      startDecoding();
    }, defaultConfig.scrambleDuration);
  }, [isAnimating, enableReducedMotion, startScrambling, startDecoding, defaultConfig.scrambleDuration]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    setIsAnimating(false);
    
    if (scrambleIntervalRef.current) {
      clearInterval(scrambleIntervalRef.current);
    }
    
    decodeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    decodeTimeoutsRef.current = [];
  }, []);

  // Reset animation to initial state
  const resetAnimation = useCallback(() => {
    stopAnimation();
    
    setCharElements(prev => prev.map(item => ({
      ...item,
      char: item.originalChar,
      isScrambling: false,
      isDecoded: false
    })));
  }, [stopAnimation]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && defaultConfig.autoStart && charElements.length > 0) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, defaultConfig.autoStart, startAnimation, charElements.length]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scrambleIntervalRef.current) {
        clearInterval(scrambleIntervalRef.current);
      }
      decodeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  return {
    charElements,
    isAnimating,
    startAnimation,
    stopAnimation,
    resetAnimation
  };
};