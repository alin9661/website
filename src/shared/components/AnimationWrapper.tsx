'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import { useInView } from 'react-intersection-observer';
import { AnimationComponentProps, AnimationConfig, PerformanceMetrics } from '../types';

interface AnimationWrapperProps extends AnimationComponentProps {
  animationId: string;
  fallbackComponent?: React.ComponentType<AnimationComponentProps>;
  enablePerformanceMonitoring?: boolean;
  onPerformanceData?: (metrics: PerformanceMetrics) => void;
}

interface AnimationLoaderProps {
  animationId: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const AnimationLoader: React.FC<AnimationLoaderProps> = ({ 
  animationId, 
  children, 
  fallback = <div className="animate-pulse bg-gray-200 h-32 rounded-lg" /> 
}) => (
  <Suspense fallback={fallback}>
    {children}
  </Suspense>
);

const usePerformanceMonitoring = (enabled: boolean, onPerformanceData?: (metrics: PerformanceMetrics) => void) => {
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const animationRef = useRef<number>();

  const measurePerformance = useCallback(() => {
    if (!enabled) return;

    const now = performance.now();
    frameCount.current++;

    if (now - lastTime.current >= 1000) {
      const fps = Math.round((frameCount.current * 1000) / (now - lastTime.current));
      const paintTime = performance.now() - now;

      const metrics: PerformanceMetrics = {
        fps,
        paintTime,
        bundleSize: 0, // Will be calculated during build
        isOptimized: fps >= 55 // Target 60fps with some tolerance
      };

      onPerformanceData?.(metrics);
      
      frameCount.current = 0;
      lastTime.current = now;
    }

    animationRef.current = requestAnimationFrame(measurePerformance);
  }, [enabled, onPerformanceData]);

  useEffect(() => {
    if (enabled) {
      animationRef.current = requestAnimationFrame(measurePerformance);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [enabled, measurePerformance]);
};

const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
};

const AnimationWrapper: React.FC<AnimationWrapperProps> = ({
  animationId,
  text,
  className = '',
  config = {},
  onAnimationComplete,
  fallbackComponent: FallbackComponent,
  enablePerformanceMonitoring = false,
  onPerformanceData,
  isVisible = true,
  enableReducedMotion = true,
  ...props
}) => {
  const [AnimationComponent, setAnimationComponent] = useState<React.ComponentType<AnimationComponentProps> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = enableReducedMotion && prefersReducedMotion;

  // Intersection Observer for scroll-triggered animations
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.1,
    triggerOnce: config.trigger === 'onScroll',
  });

  // Performance monitoring
  usePerformanceMonitoring(enablePerformanceMonitoring, onPerformanceData);

  // Dynamic import of animation component
  useEffect(() => {
    const loadAnimation = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Dynamic import based on animation ID
        const module = await import(`../../components/animations/Animation${animationId.padStart(2, '0')}/Animation${animationId.padStart(2, '0')}`);
        setAnimationComponent(() => module.default);
      } catch (err) {
        console.error(`Failed to load animation ${animationId}:`, err);
        setError(`Failed to load animation ${animationId}`);
        
        if (FallbackComponent) {
          setAnimationComponent(() => FallbackComponent);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadAnimation();
  }, [animationId, FallbackComponent]);

  // Combine refs
  const setRefs = useCallback((node: HTMLDivElement) => {
    containerRef.current = node;
    inViewRef(node);
  }, [inViewRef]);

  // Determine if animation should be visible/active
  const shouldAnimate = useMemo(() => {
    if (shouldReduceMotion) return false;
    if (!isVisible) return false;
    
    switch (config.trigger) {
      case 'onScroll':
        return inView;
      case 'onMount':
        return true;
      case 'manual':
        return false;
      default:
        return true;
    }
  }, [shouldReduceMotion, isVisible, config.trigger, inView]);

  // Loading state
  if (isLoading) {
    return (
      <div 
        ref={setRefs}
        className={`animation-wrapper loading ${className}`}
        role="img"
        aria-label="Loading animation"
      >
        <div className="animate-pulse bg-gradient-to-r from-gray-200 to-gray-300 h-32 rounded-lg flex items-center justify-center">
          <div className="text-gray-500 text-sm">Loading Animation {animationId}...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !AnimationComponent) {
    return (
      <div 
        ref={setRefs}
        className={`animation-wrapper error ${className}`}
        role="alert"
      >
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <div className="text-red-600 text-sm font-medium">Animation Error</div>
          <div className="text-red-500 text-xs mt-1">{error || `Component Animation${animationId} not found`}</div>
        </div>
      </div>
    );
  }

  // Reduced motion fallback
  if (shouldReduceMotion) {
    return (
      <div 
        ref={setRefs}
        className={`animation-wrapper reduced-motion ${className}`}
      >
        <div className="text-content">
          {Array.isArray(text) ? text.join(' ') : text}
        </div>
      </div>
    );
  }

  // Main animation component
  return (
    <div 
      ref={setRefs}
      className={`animation-wrapper ${className}`}
      data-animation-id={animationId}
      data-performance-monitoring={enablePerformanceMonitoring}
    >
      <AnimationLoader animationId={animationId}>
        <AnimationComponent
          text={text}
          config={{
            ...config,
            autoStart: shouldAnimate && config.autoStart !== false,
          }}
          onAnimationComplete={onAnimationComplete}
          isVisible={shouldAnimate}
          enableReducedMotion={shouldReduceMotion}
          {...props}
        />
      </AnimationLoader>
    </div>
  );
};

export default AnimationWrapper;