'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { MorphingState, Animation03Config, PathInterpolationCallback } from '../types';
import { generateTextPaths, interpolatePaths, easeInOutCubic } from '../textToPath';

interface UseAnimation03Props {
  phrases: string[];
  config: Animation03Config;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationComplete?: () => void;
}

interface UseAnimation03Return {
  morphingState: MorphingState;
  currentPath: string;
  startMorphing: () => void;
  stopMorphing: () => void;
  nextPhrase: () => void;
  previousPhrase: () => void;
  resetAnimation: () => void;
  morphToPhrase: (index: number) => void;
}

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
  nebulaRotationSpeed: 60,
  performance: {
    useWebGL: true,
    fallbackToCanvas: true,
    enableHardwareAcceleration: true,
    maxFPS: 60,
    adaptiveQuality: true
  }
};

export function useAnimation03({
  phrases,
  config,
  isVisible,
  enableReducedMotion,
  onAnimationComplete
}: UseAnimation03Props): UseAnimation03Return {
  const mergedConfig = { ...defaultConfig, ...config };
  
  const [morphingState, setMorphingState] = useState<MorphingState>({
    currentIndex: 0,
    isPlaying: false,
    isMorphing: false,
    phrases: phrases,
    textPaths: new Map()
  });
  
  const [currentPath, setCurrentPath] = useState<string>('');
  
  const cycleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const morphAnimationRef = useRef<number | null>(null);
  const lastMorphTimeRef = useRef<number>(0);

  // Generate text paths when phrases change
  useEffect(() => {
    if (phrases.length === 0) return;
    
    const textPaths = generateTextPaths(
      phrases,
      mergedConfig.fontSize,
      mergedConfig.fontFamily,
      mergedConfig.letterSpacing
    );
    
    setMorphingState(prev => ({
      ...prev,
      phrases: phrases,
      textPaths: textPaths
    }));
    
    // Set initial path
    const initialPath = textPaths.get(0);
    if (initialPath) {
      setCurrentPath(initialPath.d);
    }
  }, [phrases, mergedConfig.fontSize, mergedConfig.fontFamily, mergedConfig.letterSpacing]);

  // Animation loop for path interpolation
  const animatePathMorph = useCallback(
    (fromPath: string, toPath: string, onProgress: PathInterpolationCallback) => {
      const startTime = performance.now();
      const duration = mergedConfig.morphDuration;
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const rawProgress = Math.min(elapsed / duration, 1);
        const easedProgress = easeInOutCubic(rawProgress);
        
        // Interpolate between paths
        const interpolatedPath = interpolatePaths(fromPath, toPath, easedProgress);
        onProgress(interpolatedPath, easedProgress);
        
        if (rawProgress < 1 && !enableReducedMotion) {
          morphAnimationRef.current = requestAnimationFrame(animate);
        } else {
          // Animation complete
          onProgress(toPath, 1);
          morphAnimationRef.current = null;
          
          setMorphingState(prev => ({
            ...prev,
            isMorphing: false
          }));
          
          onAnimationComplete?.();
        }
      };
      
      morphAnimationRef.current = requestAnimationFrame(animate);
    },
    [mergedConfig.morphDuration, enableReducedMotion, onAnimationComplete]
  );

  // Morph to specific phrase
  const morphToPhrase = useCallback((index: number) => {
    if (morphingState.isMorphing || !morphingState.textPaths.has(index)) return;
    
    const targetPath = morphingState.textPaths.get(index);
    if (!targetPath) return;
    
    const currentTime = performance.now();
    if (currentTime - lastMorphTimeRef.current < 100) return; // Debounce
    lastMorphTimeRef.current = currentTime;
    
    setMorphingState(prev => ({
      ...prev,
      currentIndex: index,
      isMorphing: true
    }));
    
    // Cancel any existing animation
    if (morphAnimationRef.current) {
      cancelAnimationFrame(morphAnimationRef.current);
    }
    
    if (enableReducedMotion) {
      // Skip animation for reduced motion
      setCurrentPath(targetPath.d);
      setMorphingState(prev => ({
        ...prev,
        isMorphing: false
      }));
      onAnimationComplete?.();
    } else {
      // Animate the morphing
      animatePathMorph(currentPath, targetPath.d, (interpolatedPath) => {
        setCurrentPath(interpolatedPath);
      });
    }
  }, [morphingState.isMorphing, morphingState.textPaths, currentPath, enableReducedMotion, animatePathMorph, onAnimationComplete]);

  // Navigation functions
  const nextPhrase = useCallback(() => {
    const nextIndex = (morphingState.currentIndex + 1) % morphingState.phrases.length;
    morphToPhrase(nextIndex);
  }, [morphingState.currentIndex, morphingState.phrases.length, morphToPhrase]);

  const previousPhrase = useCallback(() => {
    const prevIndex = (morphingState.currentIndex - 1 + morphingState.phrases.length) % morphingState.phrases.length;
    morphToPhrase(prevIndex);
  }, [morphingState.currentIndex, morphingState.phrases.length, morphToPhrase]);

  // Auto-cycling logic
  const scheduleNextMorph = useCallback(() => {
    if (!morphingState.isPlaying || enableReducedMotion) return;
    
    cycleTimeoutRef.current = setTimeout(() => {
      nextPhrase();
      
      // Schedule next morph after current animation completes
      setTimeout(() => {
        scheduleNextMorph();
      }, mergedConfig.morphDuration);
    }, mergedConfig.cycleInterval);
  }, [morphingState.isPlaying, enableReducedMotion, nextPhrase, mergedConfig.cycleInterval, mergedConfig.morphDuration]);

  // Control functions
  const startMorphing = useCallback(() => {
    setMorphingState(prev => ({
      ...prev,
      isPlaying: true
    }));
  }, []);

  const stopMorphing = useCallback(() => {
    setMorphingState(prev => ({
      ...prev,
      isPlaying: false
    }));
    
    if (cycleTimeoutRef.current) {
      clearTimeout(cycleTimeoutRef.current);
      cycleTimeoutRef.current = null;
    }
  }, []);

  const resetAnimation = useCallback(() => {
    stopMorphing();
    
    // Cancel any ongoing animation
    if (morphAnimationRef.current) {
      cancelAnimationFrame(morphAnimationRef.current);
      morphAnimationRef.current = null;
    }
    
    // Reset to first phrase
    setMorphingState(prev => ({
      ...prev,
      currentIndex: 0,
      isMorphing: false
    }));
    
    const firstPath = morphingState.textPaths.get(0);
    if (firstPath) {
      setCurrentPath(firstPath.d);
    }
  }, [stopMorphing, morphingState.textPaths]);

  // Auto-start logic
  useEffect(() => {
    if (isVisible && mergedConfig.autoPlay && morphingState.textPaths.size > 0 && !enableReducedMotion) {
      const timer = setTimeout(() => {
        startMorphing();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, mergedConfig.autoPlay, morphingState.textPaths.size, enableReducedMotion, startMorphing]);

  // Cycling logic
  useEffect(() => {
    if (morphingState.isPlaying && !morphingState.isMorphing) {
      scheduleNextMorph();
    }
    
    return () => {
      if (cycleTimeoutRef.current) {
        clearTimeout(cycleTimeoutRef.current);
        cycleTimeoutRef.current = null;
      }
    };
  }, [morphingState.isPlaying, morphingState.isMorphing, scheduleNextMorph]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (cycleTimeoutRef.current) {
        clearTimeout(cycleTimeoutRef.current);
      }
      if (morphAnimationRef.current) {
        cancelAnimationFrame(morphAnimationRef.current);
      }
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    if (!mergedConfig.keyboardControls) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (morphingState.isPlaying) {
            stopMorphing();
          } else {
            startMorphing();
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          previousPhrase();
          break;
        case 'ArrowRight':
          e.preventDefault();
          nextPhrase();
          break;
        case 'KeyR':
          e.preventDefault();
          resetAnimation();
          break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mergedConfig.keyboardControls, morphingState.isPlaying, startMorphing, stopMorphing, nextPhrase, previousPhrase, resetAnimation]);

  return {
    morphingState,
    currentPath,
    startMorphing,
    stopMorphing,
    nextPhrase,
    previousPhrase,
    resetAnimation,
    morphToPhrase
  };
}