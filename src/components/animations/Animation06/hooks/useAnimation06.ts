import { useState, useEffect, useRef, useCallback } from 'react';
import { LiquidFillConfig, LiquidFillState, WaveData } from '../types';

interface UseAnimation06Props {
  config: LiquidFillConfig;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationComplete?: () => void;
}

export const useAnimation06 = ({
  config,
  isVisible,
  enableReducedMotion,
  onAnimationComplete
}: UseAnimation06Props) => {
  const [state, setState] = useState<LiquidFillState>({
    scrollProgress: 0,
    fillHeight: 0,
    isAnimating: false,
    waveOffset: 0,
    documentHeight: 0,
    viewportHeight: 0
  });

  const animationFrameRef = useRef<number | null>(null);
  const lastScrollTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const defaultConfig: Required<LiquidFillConfig> = {
    fillSpeed: 0.02,
    maxFillHeight: 100,
    waveAmplitude: 20,
    waveFrequency: 0.01,
    scrollSensitivity: 0.8,
    autoFill: false,
    fillDirection: 'bottom-to-top',
    liquidColors: ['#00d4ff', '#0099cc', '#ff6b6b', '#4ecdc4'],
    clipPathSteps: 20,
    clickToRestart: true,
    autoStart: true,
    ...config
  };

  // Wave configurations for multiple wave layers
  const waveConfigs: WaveData[] = [
    { amplitude: defaultConfig.waveAmplitude, frequency: defaultConfig.waveFrequency, phase: 0, speed: 1 },
    { amplitude: defaultConfig.waveAmplitude * 0.7, frequency: defaultConfig.waveFrequency * 1.5, phase: Math.PI / 2, speed: 0.8 },
    { amplitude: defaultConfig.waveAmplitude * 0.5, frequency: defaultConfig.waveFrequency * 2, phase: Math.PI, speed: 0.6 }
  ];

  // Calculate document dimensions
  const calculateDimensions = useCallback(() => {
    const documentHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );
    
    const viewportHeight = window.innerHeight;
    
    setState(prev => ({
      ...prev,
      documentHeight,
      viewportHeight
    }));
  }, []);

  // Generate clip path for liquid fill with wave effect
  const generateClipPath = useCallback((fillHeight: number, waveOffset: number) => {
    const steps = defaultConfig.clipPathSteps;
    const wavePoints: string[] = [];
    
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * 100;
      let waveHeight = 0;
      
      // Combine multiple wave frequencies for more realistic liquid effect
      waveConfigs.forEach(wave => {
        waveHeight += Math.sin(
          (i / steps) * Math.PI * 4 * wave.frequency + 
          waveOffset * wave.speed + 
          wave.phase
        ) * wave.amplitude * 0.1; // Scale down for subtle effect
      });
      
      const y = Math.max(0, Math.min(100, 100 - fillHeight + waveHeight));
      wavePoints.push(`${x}% ${y}%`);
    }
    
    // Create polygon points for clip-path
    if (defaultConfig.fillDirection === 'bottom-to-top') {
      return `polygon(${wavePoints.join(', ')}, 100% 100%, 0% 100%)`;
    } else {
      return `polygon(0% 0%, ${wavePoints.join(', ')}, 100% 0%)`;
    }
  }, [defaultConfig.clipPathSteps, defaultConfig.fillDirection, waveConfigs]);

  // Update fill height based on scroll progress
  const updateFillHeight = useCallback((targetFillHeight: number) => {
    setState(prev => {
      const fillDiff = targetFillHeight - prev.fillHeight;
      const newFillHeight = prev.fillHeight + fillDiff * defaultConfig.fillSpeed;
      
      return {
        ...prev,
        fillHeight: newFillHeight
      };
    });
  }, [defaultConfig.fillSpeed]);

  // Handle scroll event
  const handleScroll = useCallback(() => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const maxScroll = state.documentHeight - state.viewportHeight;
    
    if (maxScroll <= 0) return;
    
    const scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
    const targetFillHeight = scrollProgress * defaultConfig.maxFillHeight * defaultConfig.scrollSensitivity;
    
    setState(prev => ({
      ...prev,
      scrollProgress
    }));
    
    updateFillHeight(targetFillHeight);
    lastScrollTimeRef.current = performance.now();
  }, [state.documentHeight, state.viewportHeight, defaultConfig.maxFillHeight, defaultConfig.scrollSensitivity, updateFillHeight]);

  // Animation loop
  const animate = useCallback((currentTime: number) => {
    if (!state.isAnimating) return;
    
    if (!startTimeRef.current) {
      startTimeRef.current = currentTime;
    }
    
    // Update wave offset for continuous wave motion
    setState(prev => ({
      ...prev,
      waveOffset: prev.waveOffset + defaultConfig.waveFrequency
    }));
    
    // Apply liquid fill clip path
    const clipPath = generateClipPath(state.fillHeight, state.waveOffset);
    const liquidFills = document.querySelectorAll('.liquid-fill');
    liquidFills.forEach(fill => {
      (fill as HTMLElement).style.clipPath = clipPath;
    });
    
    // Update CSS custom properties
    document.documentElement.style.setProperty('--liquid-fill-height', `${state.fillHeight}%`);
    document.documentElement.style.setProperty('--scroll-progress', state.scrollProgress.toString());
    document.documentElement.style.setProperty('--wave-offset', `${state.waveOffset}px`);
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [state.isAnimating, state.fillHeight, state.waveOffset, state.scrollProgress, defaultConfig.waveFrequency, generateClipPath]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (enableReducedMotion) {
      // Set static fill for reduced motion
      setState(prev => ({
        ...prev,
        fillHeight: 50,
        isAnimating: false
      }));
      
      const liquidFills = document.querySelectorAll('.liquid-fill');
      liquidFills.forEach(fill => {
        (fill as HTMLElement).style.clipPath = 'polygon(0 50%, 100% 50%, 100% 100%, 0 100%)';
      });
      return;
    }
    
    setState(prev => ({ ...prev, isAnimating: true }));
    startTimeRef.current = 0;
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [enableReducedMotion, animate]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    setState(prev => ({ ...prev, isAnimating: false }));
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  // Reset animation
  const resetAnimation = useCallback(() => {
    stopAnimation();
    
    setState(prev => ({
      ...prev,
      scrollProgress: 0,
      fillHeight: 0,
      waveOffset: 0
    }));
    
    // Reset fill visual
    const liquidFills = document.querySelectorAll('.liquid-fill');
    liquidFills.forEach(fill => {
      (fill as HTMLElement).style.clipPath = 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)';
    });
    
    // Smooth scroll to top
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    
    // Reset CSS custom properties
    document.documentElement.style.setProperty('--liquid-fill-height', '0%');
    document.documentElement.style.setProperty('--scroll-progress', '0');
    document.documentElement.style.setProperty('--wave-offset', '0px');
  }, [stopAnimation]);

  // Throttled scroll handler
  const throttleRef = useRef<NodeJS.Timeout | null>(null);
  const throttledHandleScroll = useCallback(() => {
    if (throttleRef.current) return;
    
    throttleRef.current = setTimeout(() => {
      handleScroll();
      throttleRef.current = null;
    }, 16); // ~60fps
  }, [handleScroll]);

  // Handle resize
  const handleResize = useCallback(() => {
    calculateDimensions();
    handleScroll(); // Recalculate scroll progress
  }, [calculateDimensions, handleScroll]);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      stopAnimation();
    } else if (!state.isAnimating && isVisible) {
      startAnimation();
    }
  }, [stopAnimation, startAnimation, state.isAnimating, isVisible]);

  // Setup event listeners
  useEffect(() => {
    calculateDimensions();
    
    const handleScrollEvent = () => throttledHandleScroll();
    const handleResizeEvent = () => handleResize();
    const handleVisibilityChangeEvent = () => handleVisibilityChange();
    
    window.addEventListener('scroll', handleScrollEvent, { passive: true });
    window.addEventListener('resize', handleResizeEvent);
    document.addEventListener('visibilitychange', handleVisibilityChangeEvent);
    
    // Support for reduced motion changes
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stopAnimation();
      } else if (isVisible) {
        startAnimation();
      }
    };
    
    prefersReducedMotion.addEventListener('change', handleMotionChange);
    
    return () => {
      window.removeEventListener('scroll', handleScrollEvent);
      window.removeEventListener('resize', handleResizeEvent);
      document.removeEventListener('visibilitychange', handleVisibilityChangeEvent);
      prefersReducedMotion.removeEventListener('change', handleMotionChange);
      
      if (throttleRef.current) {
        clearTimeout(throttleRef.current);
      }
    };
  }, [throttledHandleScroll, handleResize, handleVisibilityChange, calculateDimensions, isVisible, startAnimation, stopAnimation]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && defaultConfig.autoStart && !enableReducedMotion) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, defaultConfig.autoStart, enableReducedMotion, startAnimation]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopAnimation();
      if (throttleRef.current) {
        clearTimeout(throttleRef.current);
      }
    };
  }, [stopAnimation]);

  return {
    ...state,
    startAnimation,
    stopAnimation,
    resetAnimation,
    updateFillHeight: (height: number) => {
      setState(prev => ({ ...prev, fillHeight: height }));
    }
  };
};