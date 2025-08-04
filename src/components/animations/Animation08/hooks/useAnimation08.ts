import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  SlideUpAnimationConfig, 
  SlideUpAnimationState, 
  UseSlideUpAnimation,
  IntersectionHandler 
} from '../types';

interface UseAnimation08Props {
  config: SlideUpAnimationConfig;
  isVisible: boolean;
  enableReducedMotion: boolean;
  onAnimationStart?: (element: HTMLElement) => void;
  onAnimationComplete?: () => void;
}

export const useAnimation08 = ({
  config,
  isVisible,
  enableReducedMotion,
  onAnimationStart,
  onAnimationComplete
}: UseAnimation08Props): UseSlideUpAnimation => {
  const [state, setState] = useState<SlideUpAnimationState>({
    isInitialized: false,
    observer: null,
    animatedElements: new Set(),
    pendingAnimations: [],
    isAnimating: false
  });

  const elementsRef = useRef<HTMLElement[]>([]);
  const boundMethodsRef = useRef<{
    handleIntersection: IntersectionHandler;
    handleVisibilityChange: () => void;
    handleResize: () => void;
  }>({
    handleIntersection: () => {},
    handleVisibilityChange: () => {},
    handleResize: () => {}
  });

  // Throttle utility function
  const throttle = useCallback((func: Function, limit: number) => {
    let inThrottle: boolean;
    return function(this: any, ...args: any[]) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }, []);

  // Find and prepare slide-up elements
  const findElements = useCallback(() => {
    const slideUpTexts = Array.from(document.querySelectorAll('.slide-up-text')) as HTMLElement[];
    elementsRef.current = slideUpTexts;
    
    // Pre-process elements for animation
    slideUpTexts.forEach((element, index) => {
      element.dataset.slideIndex = index.toString();
      element.classList.remove('slide-up-active');
      
      const delay = parseInt(element.dataset.delay || '0');
      element.dataset.parsedDelay = delay.toString();
    });

    return slideUpTexts.length > 0;
  }, []);

  // Handle intersection observer events
  const handleIntersection: IntersectionHandler = useCallback((entries) => {
    entries.forEach(entry => {
      const element = entry.target as HTMLElement;
      const slideIndex = parseInt(element.dataset.slideIndex || '0');
      
      if (entry.isIntersecting && !state.animatedElements.has(slideIndex)) {
        triggerSlideUpAnimation(element);
        
        setState(prev => {
          const newAnimatedElements = new Set(prev.animatedElements);
          newAnimatedElements.add(slideIndex);
          return {
            ...prev,
            animatedElements: newAnimatedElements
          };
        });
        
        if (config.observeOnce && state.observer) {
          state.observer.unobserve(element);
        }
      } else if (!entry.isIntersecting && !config.observeOnce) {
        resetSlideUpAnimation(element);
        setState(prev => {
          const newAnimatedElements = new Set(prev.animatedElements);
          newAnimatedElements.delete(slideIndex);
          return {
            ...prev,
            animatedElements: newAnimatedElements
          };
        });
      }
    });
  }, [state.animatedElements, state.observer, config.observeOnce]);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      pauseAnimations();
    } else {
      resumeAnimations();
    }
  }, []);

  // Handle resize for responsive adjustments
  const handleResize = useCallback(() => {
    updateResponsiveSettings();
  }, []);

  // Set up bound methods
  useEffect(() => {
    boundMethodsRef.current = {
      handleIntersection,
      handleVisibilityChange,
      handleResize: throttle(handleResize, 250)
    };
  }, [handleIntersection, handleVisibilityChange, handleResize, throttle]);

  // Trigger slide-up animation for a single element
  const triggerSlideUpAnimation = useCallback((element: HTMLElement) => {
    const delay = parseInt(element.dataset.parsedDelay || '0');
    
    const container = element.closest('.content-section, .hero-section, .interactive-section, .footer-section') as HTMLElement;
    const containerElements = container ? 
      Array.from(container.querySelectorAll('.slide-up-text')) as HTMLElement[] : 
      [element];

    if (containerElements.length > 1 && containerElements.includes(element)) {
      triggerStaggeredAnimation(containerElements);
    } else {
      const timeout = setTimeout(() => {
        element.classList.add('slide-up-active');
        onAnimationStart?.(element);
      }, delay);

      setState(prev => ({
        ...prev,
        pendingAnimations: [...prev.pendingAnimations, timeout]
      }));
    }
  }, [onAnimationStart]);

  // Trigger staggered animation for multiple elements
  const triggerStaggeredAnimation = useCallback((elements: HTMLElement[]) => {
    elements.forEach((element, index) => {
      const baseDelay = parseInt(element.dataset.parsedDelay || '0');
      const staggerDelay = index * (config.staggerDelay || 150);
      const totalDelay = baseDelay + staggerDelay;
      
      const timeout = setTimeout(() => {
        if (!element.classList.contains('slide-up-active')) {
          element.classList.add('slide-up-active');
          onAnimationStart?.(element);
        }
      }, totalDelay);

      setState(prev => ({
        ...prev,
        pendingAnimations: [...prev.pendingAnimations, timeout]
      }));
    });
  }, [config.staggerDelay, onAnimationStart]);

  // Reset slide-up animation
  const resetSlideUpAnimation = useCallback((element: HTMLElement) => {
    element.classList.remove('slide-up-active');
  }, []);

  // Update responsive settings based on screen size
  const updateResponsiveSettings = useCallback(() => {
    const isMobile = window.innerWidth <= 768;
    const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
    
    if (isMobile) {
      document.documentElement.style.setProperty('--slide-duration', '0.6s');
      document.documentElement.style.setProperty('--slide-distance', '40px');
    } else if (isTablet) {
      document.documentElement.style.setProperty('--slide-duration', '0.7s');
      document.documentElement.style.setProperty('--slide-distance', '50px');
    } else {
      document.documentElement.style.setProperty('--slide-duration', '0.8s');
      document.documentElement.style.setProperty('--slide-distance', '60px');
    }
  }, []);

  // Pause animations
  const pauseAnimations = useCallback(() => {
    elementsRef.current.forEach(element => {
      element.style.animationPlayState = 'paused';
    });
  }, []);

  // Resume animations
  const resumeAnimations = useCallback(() => {
    elementsRef.current.forEach(element => {
      element.style.animationPlayState = 'running';
    });
  }, []);

  // Set up intersection observer
  const setupIntersectionObserver = useCallback(() => {
    if (typeof window === 'undefined' || !window.IntersectionObserver) return null;

    const observer = new IntersectionObserver(
      boundMethodsRef.current?.handleIntersection || (() => {}),
      {
        threshold: config.threshold || 0.3,
        rootMargin: config.rootMargin || '0px 0px -100px 0px'
      }
    );

    setState(prev => ({ ...prev, observer }));
    return observer;
  }, [config.threshold, config.rootMargin]);

  // Start observing elements
  const startObserving = useCallback(() => {
    if (!state.observer) return;

    elementsRef.current.forEach(element => {
      state.observer!.observe(element);
    });
  }, [state.observer]);

  // Initialize animation system
  const startAnimation = useCallback(() => {
    if (state.isInitialized) return;

    const hasElements = findElements();
    if (!hasElements) return;

    const observer = setupIntersectionObserver();
    if (!observer) return;

    // Set up event listeners
    document.addEventListener('visibilitychange', boundMethodsRef.current?.handleVisibilityChange || (() => {}));
    window.addEventListener('resize', boundMethodsRef.current?.handleResize || (() => {}));

    // Handle reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setReducedMotionMode();
      } else {
        setNormalMotionMode();
      }
    };

    prefersReducedMotion.addEventListener('change', handleReducedMotionChange);

    if (prefersReducedMotion.matches) {
      setReducedMotionMode();
    }

    if (config.autoStart) {
      startObserving();
    }

    setState(prev => ({ ...prev, isInitialized: true, observer }));
  }, [state.isInitialized, findElements, setupIntersectionObserver, config.autoStart, startObserving]);

  // Set reduced motion mode
  const setReducedMotionMode = useCallback(() => {
    document.body.classList.add('reduced-motion');
    elementsRef.current.forEach(element => {
      element.classList.add('slide-up-active');
    });
  }, []);

  // Set normal motion mode
  const setNormalMotionMode = useCallback(() => {
    document.body.classList.remove('reduced-motion');
    setState(prev => ({ ...prev, animatedElements: new Set() }));
    elementsRef.current.forEach(element => {
      element.classList.remove('slide-up-active');
    });
    startObserving();
  }, [startObserving]);

  // Reset all animations
  const resetAllAnimations = useCallback(() => {
    // Clear pending timeouts
    state.pendingAnimations.forEach(timeout => clearTimeout(timeout));
    
    setState(prev => ({
      ...prev,
      animatedElements: new Set(),
      pendingAnimations: []
    }));

    elementsRef.current.forEach(element => {
      element.classList.remove('slide-up-active');
    });

    startObserving();
  }, [state.pendingAnimations, startObserving]);

  // Reset animation
  const resetAnimation = useCallback(() => {
    // Clear pending timeouts
    state.pendingAnimations.forEach(timeout => clearTimeout(timeout));
    
    // Disconnect observer
    if (state.observer) {
      state.observer.disconnect();
    }

    // Remove event listeners
    document.removeEventListener('visibilitychange', boundMethodsRef.current?.handleVisibilityChange || (() => {}));
    window.removeEventListener('resize', boundMethodsRef.current?.handleResize || (() => {}));

    // Reset elements
    elementsRef.current.forEach(element => {
      element.classList.remove('slide-up-active');
      delete element.dataset.slideIndex;
      delete element.dataset.parsedDelay;
    });

    setState({
      isInitialized: false,
      observer: null,
      animatedElements: new Set(),
      pendingAnimations: [],
      isAnimating: false
    });
  }, [state.observer, state.pendingAnimations]);

  // Animate element manually
  const animateElementManually = useCallback((selector: string, delay = 0) => {
    const element = document.querySelector(selector) as HTMLElement;
    if (element) {
      const timeout = setTimeout(() => {
        element.classList.add('slide-up-active');
        onAnimationStart?.(element);
      }, delay);

      setState(prev => ({
        ...prev,
        pendingAnimations: [...prev.pendingAnimations, timeout]
      }));
    }
  }, [onAnimationStart]);

  // Create wave effect
  const createWaveEffect = useCallback((
    direction: 'top-to-bottom' | 'bottom-to-top' | 'center-out' = 'top-to-bottom', 
    delay = 100
  ) => {
    let elements = [...elementsRef.current];
    
    if (direction === 'bottom-to-top') {
      elements.reverse();
    } else if (direction === 'center-out') {
      const mid = Math.floor(elements.length / 2);
      const firstHalf = elements.slice(0, mid).reverse();
      const secondHalf = elements.slice(mid);
      elements = interleaveArrays(firstHalf, secondHalf);
    }
    
    // Reset all first
    elements.forEach(element => {
      element.classList.remove('slide-up-active');
    });
    
    // Trigger wave
    elements.forEach((element, index) => {
      const timeout = setTimeout(() => {
        element.classList.add('slide-up-active');
        onAnimationStart?.(element);
      }, index * delay);

      setState(prev => ({
        ...prev,
        pendingAnimations: [...prev.pendingAnimations, timeout]
      }));
    });
  }, [onAnimationStart]);

  // Utility function to interleave arrays
  const interleaveArrays = useCallback((arr1: HTMLElement[], arr2: HTMLElement[]): HTMLElement[] => {
    const result: HTMLElement[] = [];
    const maxLength = Math.max(arr1.length, arr2.length);
    
    for (let i = 0; i < maxLength; i++) {
      if (i < arr1.length) result.push(arr1[i]);
      if (i < arr2.length) result.push(arr2[i]);
    }
    
    return result;
  }, []);

  // Get performance metrics
  const getPerformanceMetrics = useCallback(() => {
    return {
      totalElements: elementsRef.current.length,
      animatedElements: state.animatedElements.size,
      pendingAnimations: state.pendingAnimations.length,
      observerActive: !!state.observer,
      isInitialized: state.isInitialized
    };
  }, [state]);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && config.autoStart && !enableReducedMotion) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, config.autoStart, enableReducedMotion, startAnimation]);

  // Update responsive settings on mount and resize
  useEffect(() => {
    updateResponsiveSettings();
  }, [updateResponsiveSettings]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      resetAnimation();
    };
  }, [resetAnimation]);

  return {
    startAnimation,
    resetAnimation,
    triggerStaggeredAnimation,
    animateElementManually,
    createWaveEffect,
    resetAllAnimations,
    getPerformanceMetrics,
    state
  };
};