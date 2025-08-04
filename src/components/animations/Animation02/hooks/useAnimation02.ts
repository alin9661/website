import { useState, useEffect, useRef, useCallback } from 'react';
import { FlipTextState, FlipTextConfig, TextPair } from '../types';

interface UseAnimation02Props {
  textPairs: TextPair[];
  config: FlipTextConfig;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationComplete?: () => void;
}

export const useAnimation02 = ({
  textPairs,
  config,
  isVisible,
  enableReducedMotion,
  onAnimationComplete
}: UseAnimation02Props) => {
  const [flipState, setFlipState] = useState<FlipTextState>({
    textPairs,
    currentCycle: 0,
    isAnimating: false,
    isFlipping: false
  });

  const animationTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const cycleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const defaultConfig = {
    flipDuration: 800,
    staggerDelay: 300,
    autoStart: true,
    clickToRestart: true,
    cycleInterval: 4000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    perspectiveDistance: 1000,
    ...config
  };

  // Clear all timeouts
  const clearTimeouts = useCallback(() => {
    animationTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    animationTimeoutsRef.current = [];
    
    if (cycleIntervalRef.current) {
      clearInterval(cycleIntervalRef.current);
      cycleIntervalRef.current = null;
    }
  }, []);

  // Flip sequence for all text elements
  const performFlipSequence = useCallback(() => {
    setFlipState(prev => {
      if (prev.isAnimating || enableReducedMotion) return prev;
      return { ...prev, isAnimating: true };
    });

    clearTimeouts();

    // Stagger the flip animations
    textPairs.forEach((_, index) => {
      const timeout = setTimeout(() => {
        setFlipState(prev => ({ ...prev, isFlipping: true }));
        
        // Remove flipping state after duration
        const flipEndTimeout = setTimeout(() => {
          setFlipState(prev => ({ ...prev, isFlipping: false }));
          
          // Swap text pairs
          setFlipState(prev => ({
            ...prev,
            textPairs: prev.textPairs.map((pair, i) => 
              i === index ? { front: pair.back, back: pair.front } : pair
            )
          }));
        }, defaultConfig.flipDuration);

        animationTimeoutsRef.current.push(flipEndTimeout);
      }, index * defaultConfig.staggerDelay);

      animationTimeoutsRef.current.push(timeout);
    });

    // Mark animation as complete
    const totalDuration = (textPairs.length * defaultConfig.staggerDelay) + defaultConfig.flipDuration;
    const completionTimeout = setTimeout(() => {
      setFlipState(prev => ({ ...prev, isAnimating: false }));
      onAnimationComplete?.();
    }, totalDuration);

    animationTimeoutsRef.current.push(completionTimeout);
  }, [enableReducedMotion, textPairs, defaultConfig.flipDuration, defaultConfig.staggerDelay, onAnimationComplete, clearTimeouts]);

  // Stop cycling animation
  const stopCycling = useCallback(() => {
    if (cycleIntervalRef.current) {
      clearInterval(cycleIntervalRef.current);
      cycleIntervalRef.current = null;
    }
  }, []);

  // Start cycling animation
  const startCycling = useCallback(() => {
    if (defaultConfig.cycleInterval > 0 && !enableReducedMotion) {
      cycleIntervalRef.current = setInterval(() => {
        performFlipSequence();
      }, defaultConfig.cycleInterval);
    }
  }, [defaultConfig.cycleInterval, enableReducedMotion, performFlipSequence]);

  // Next cycle
  const nextCycle = useCallback(() => {
    setFlipState(prev => {
      if (prev.isAnimating) return prev;
      performFlipSequence();
      return { ...prev, currentCycle: prev.currentCycle + 1 };
    });
  }, [performFlipSequence]);

  // Previous cycle
  const previousCycle = useCallback(() => {
    setFlipState(prev => {
      if (prev.isAnimating) return prev;
      performFlipSequence();
      return { 
        ...prev, 
        currentCycle: Math.max(0, prev.currentCycle - 1) 
      };
    });
  }, [performFlipSequence]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (enableReducedMotion) return;
    
    // Start initial animation with delay
    const timeout = setTimeout(() => {
      performFlipSequence();
      
      // Start cycling after initial animation
      const cycleTimeout = setTimeout(() => {
        startCycling();
      }, (textPairs.length * defaultConfig.staggerDelay) + 1000);
      
      animationTimeoutsRef.current.push(cycleTimeout);
    }, 500);

    animationTimeoutsRef.current.push(timeout);
  }, [enableReducedMotion, performFlipSequence, textPairs.length, defaultConfig.staggerDelay, startCycling]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    setFlipState(prev => ({ ...prev, isAnimating: false, isFlipping: false }));
    stopCycling();
    clearTimeouts();
  }, [stopCycling, clearTimeouts]);

  // Reset animation
  const resetAnimation = useCallback(() => {
    stopAnimation();
    
    setFlipState({
      textPairs,
      currentCycle: 0,
      isAnimating: false,
      isFlipping: false
    });

    // Restart with delay
    const timeout = setTimeout(() => {
      startAnimation();
    }, 300);

    animationTimeoutsRef.current.push(timeout);
  }, [stopAnimation, textPairs, startAnimation]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && defaultConfig.autoStart && textPairs.length > 0) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, defaultConfig.autoStart, startAnimation, textPairs.length]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimeouts();
    };
  }, [clearTimeouts]);

  // Handle visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopCycling();
      } else if (isVisible && !flipState.isAnimating && defaultConfig.cycleInterval > 0) {
        startCycling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isVisible, flipState.isAnimating, defaultConfig.cycleInterval, startCycling, stopCycling]);

  // Update textPairs when prop changes
  useEffect(() => {
    setFlipState(prev => ({ ...prev, textPairs }));
  }, [textPairs]);

  return {
    flipState,
    startAnimation,
    stopAnimation,
    resetAnimation,
    nextCycle,
    previousCycle
  };
};