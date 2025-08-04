import { useState, useEffect, useRef, useCallback } from 'react';
import { Animation04Config, Animation04State, TextPathData, StrokePathSegment, WaveLayer } from '../types';

interface UseAnimation04Props {
  textPaths: TextPathData[];
  config: Animation04Config;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationComplete?: () => void;
}

export const useAnimation04 = ({
  textPaths,
  config,
  isVisible,
  enableReducedMotion,
  onAnimationComplete
}: UseAnimation04Props) => {
  const [animationState, setAnimationState] = useState<Animation04State>({
    isAnimating: false,
    currentPhase: 'idle',
    textPaths: [],
    wavePhase: 0,
    completedSegments: 0,
    totalSegments: 0
  });

  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const strokeTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const waveAnimationRef = useRef<number>();

  // Calculate total segments for progress tracking
  const totalSegments = textPaths.reduce((sum, textPath) => 
    sum + textPath.pathSegments.length, 0
  );

  // Initialize animation state
  useEffect(() => {
    setAnimationState(prev => ({
      ...prev,
      textPaths,
      totalSegments
    }));
  }, [textPaths, totalSegments]);

  // Wave animation loop
  const animateWaves = useCallback((timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp;
    }

    const elapsed = timestamp - startTimeRef.current;
    const phase = (elapsed * config.waveSpeed) / 1000;

    setAnimationState(prev => ({
      ...prev,
      wavePhase: phase
    }));

    if (!enableReducedMotion) {
      waveAnimationRef.current = requestAnimationFrame(animateWaves);
    }
  }, [config.waveSpeed, enableReducedMotion]);

  // Start wave animation
  const startWaveAnimation = useCallback(() => {
    if (waveAnimationRef.current) {
      cancelAnimationFrame(waveAnimationRef.current);
    }
    startTimeRef.current = undefined;
    waveAnimationRef.current = requestAnimationFrame(animateWaves);
  }, [animateWaves]);

  // Stop wave animation
  const stopWaveAnimation = useCallback(() => {
    if (waveAnimationRef.current) {
      cancelAnimationFrame(waveAnimationRef.current);
      waveAnimationRef.current = undefined;
    }
  }, []);

  // Add hand-drawn variation to path
  const addHandDrawnVariation = useCallback((pathData: string, variation: number): string => {
    if (variation === 0) return pathData;

    // Parse and modify path data to add slight variations
    // This is a simplified implementation - in a real app you'd want more sophisticated path manipulation
    return pathData.replace(/([ML])\s*([\d.-]+)\s*([\d.-]+)/g, (match, command, x, y) => {
      const varX = parseFloat(x) + (Math.random() - 0.5) * variation * 2;
      const varY = parseFloat(y) + (Math.random() - 0.5) * variation * 2;
      return `${command} ${varX.toFixed(2)} ${varY.toFixed(2)}`;
    });
  }, []);

  // Animate stroke drawing for a single segment
  const animateStrokeSegment = useCallback((
    segmentId: string,
    pathElement: SVGPathElement,
    delay: number,
    duration: number
  ) => {
    const timeout = setTimeout(() => {
      const length = pathElement.getTotalLength();
      
      // Set initial state
      pathElement.style.strokeDasharray = `${length}`;
      pathElement.style.strokeDashoffset = `${length}`;
      pathElement.style.opacity = '1';

      // Add hand-drawn variation if enabled
      if (config.handDrawnVariation > 0) {
        const originalPath = pathElement.getAttribute('d') || '';
        const variedPath = addHandDrawnVariation(originalPath, config.handDrawnVariation);
        pathElement.setAttribute('d', variedPath);
      }

      // Animate stroke drawing
      pathElement.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
      pathElement.style.strokeDashoffset = '0';

      // Mark segment as complete after animation
      setTimeout(() => {
        setAnimationState(prev => ({
          ...prev,
          completedSegments: prev.completedSegments + 1
        }));

        // Check if all segments are complete
        if (animationState.completedSegments + 1 >= totalSegments) {
          setAnimationState(prev => ({
            ...prev,
            currentPhase: 'complete',
            isAnimating: false
          }));
          onAnimationComplete?.();
        }
      }, duration);

    }, delay);

    strokeTimeoutsRef.current.push(timeout);
  }, [config.handDrawnVariation, addHandDrawnVariation, animationState.completedSegments, totalSegments, onAnimationComplete]);

  // Start stroke drawing animation
  const startStrokeAnimation = useCallback(() => {
    if (enableReducedMotion) return;

    // Clear existing timeouts
    strokeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    strokeTimeoutsRef.current = [];

    setAnimationState(prev => ({
      ...prev,
      isAnimating: true,
      currentPhase: 'drawing',
      completedSegments: 0
    }));

    // Find all path elements and animate them
    const pathElements = document.querySelectorAll('[data-stroke-segment]');
    
    pathElements.forEach((element, index) => {
      const pathElement = element as SVGPathElement;
      const segmentId = pathElement.getAttribute('data-stroke-segment') || '';
      const delay = index * config.pathSegmentDelay + config.drawDelay;
      
      animateStrokeSegment(segmentId, pathElement, delay, config.strokeDrawDuration);
    });
  }, [
    enableReducedMotion,
    config.pathSegmentDelay,
    config.drawDelay,
    config.strokeDrawDuration,
    animateStrokeSegment
  ]);

  // Reset animation to initial state
  const resetAnimation = useCallback(() => {
    // Clear timeouts
    strokeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    strokeTimeoutsRef.current = [];

    // Reset stroke elements
    const pathElements = document.querySelectorAll('[data-stroke-segment]');
    pathElements.forEach(element => {
      const pathElement = element as SVGPathElement;
      pathElement.style.strokeDasharray = 'none';
      pathElement.style.strokeDashoffset = '0';
      pathElement.style.opacity = '0';
      pathElement.style.transition = 'none';
    });

    setAnimationState(prev => ({
      ...prev,
      isAnimating: false,
      currentPhase: 'idle',
      completedSegments: 0
    }));
  }, []);

  // Main animation start function
  const startAnimation = useCallback(() => {
    if (animationState.isAnimating) return;

    resetAnimation();
    startWaveAnimation();
    
    // Start stroke animation after a brief delay
    setTimeout(() => {
      startStrokeAnimation();
    }, 300);
  }, [animationState.isAnimating, resetAnimation, startWaveAnimation, startStrokeAnimation]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && config.autoStart && !enableReducedMotion && textPaths.length > 0) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, config.autoStart, enableReducedMotion, textPaths.length, startAnimation]);

  // Start wave animation when component mounts
  useEffect(() => {
    if (!enableReducedMotion) {
      startWaveAnimation();
    }

    return () => {
      stopWaveAnimation();
      strokeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    };
  }, [enableReducedMotion, startWaveAnimation, stopWaveAnimation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWaveAnimation();
      strokeTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [stopWaveAnimation]);

  return {
    animationState,
    startAnimation,
    resetAnimation,
    startStrokeAnimation,
    startWaveAnimation,
    stopWaveAnimation
  };
};