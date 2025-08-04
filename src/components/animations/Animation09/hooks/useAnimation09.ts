'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Text3DState,
  UseText3DParallax,
  Animation09Config,
  TextElement3D,
  defaultText3DConfig
} from '../types';

interface UseAnimation09Props {
  config?: Animation09Config;
  isVisible?: boolean;
  enableReducedMotion?: boolean;
  onAnimationStart?: (element: HTMLElement) => void;
  onAnimationComplete?: () => void;
}

export function useAnimation09({
  config = {},
  isVisible = true,
  enableReducedMotion = false,
  onAnimationStart,
  onAnimationComplete
}: UseAnimation09Props): UseText3DParallax {
  const mergedConfig = { ...defaultText3DConfig, ...config };
  
  const [state, setState] = useState<Text3DState>({
    isInitialized: false,
    mouseX: 0,
    mouseY: 0,
    scrollY: 0,
    windowWidth: typeof window !== 'undefined' ? window.innerWidth : 1200,
    windowHeight: typeof window !== 'undefined' ? window.innerHeight : 800,
    isAnimating: false,
    animationFrame: null,
    lastMouseTime: 0,
    rotationX: 0,
    rotationY: 0,
    currentPanel: 1
  });

  const elementsRef = useRef<{
    contentContainer: HTMLElement | null;
    text3DContainers: HTMLElement[];
    textElements: TextElement3D[];
    navButtons: HTMLElement[];
    featureItems: HTMLElement[];
  }>({
    contentContainer: null,
    text3DContainers: [],
    textElements: [],
    navButtons: [],
    featureItems: []
  });

  const boundMethodsRef = useRef<{
    handleMouseMove: (event: MouseEvent) => void;
    handleScroll: () => void;
    handleResize: () => void;
    handleVisibilityChange: () => void;
    handleNavClick: (event: Event) => void;
    animate: () => void;
  }>();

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

  // Find and initialize DOM elements
  const findElements = useCallback(() => {
    if (typeof window === 'undefined') return false;

    const contentContainer = document.querySelector('.content-container') as HTMLElement;
    const text3DContainers = Array.from(document.querySelectorAll('.text-3d-container')) as HTMLElement[];
    const navButtons = Array.from(document.querySelectorAll('.nav-button')) as HTMLElement[];
    const featureItems = Array.from(document.querySelectorAll('.feature-item')) as HTMLElement[];

    if (!contentContainer || text3DContainers.length === 0) {
      console.warn('Required 3D text elements not found');
      return false;
    }

    // Create text element objects
    const textElements: TextElement3D[] = text3DContainers.map((container, index) => ({
      element: container,
      foreground: container.querySelector('.text-3d-foreground') as HTMLElement,
      shadow: container.querySelector('.text-3d-shadow') as HTMLElement,
      background: container.querySelector('.text-3d-background') as HTMLElement,
      container,
      depth: index + 1,
      isVisible: false
    }));

    elementsRef.current = {
      contentContainer,
      text3DContainers,
      textElements,
      navButtons,
      featureItems
    };

    return true;
  }, []);

  // Handle mouse movement for parallax
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (enableReducedMotion || !mergedConfig.mouseFollowEnabled) return;

    const mouseX = event.clientX;
    const mouseY = event.clientY;
    const lastMouseTime = performance.now();

    setState(prev => ({ ...prev, mouseX, mouseY, lastMouseTime }));

    // Calculate normalized mouse position (-1 to 1)
    const normalizedX = (mouseX / state.windowWidth - 0.5) * 2;
    const normalizedY = (mouseY / state.windowHeight - 0.5) * 2;

    // Calculate rotation values if enabled
    if (mergedConfig.rotationEnabled) {
      const rotationY = normalizedX * 15; // Max 15 degrees
      const rotationX = -normalizedY * 10; // Max 10 degrees
      setState(prev => ({ ...prev, rotationX, rotationY }));
    }
  }, [enableReducedMotion, mergedConfig.mouseFollowEnabled, mergedConfig.rotationEnabled, state.windowWidth, state.windowHeight]);

  // Handle scroll for parallax
  const handleScroll = useCallback(() => {
    if (enableReducedMotion || !mergedConfig.scrollParallaxEnabled) return;

    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    setState(prev => ({ ...prev, scrollY }));
  }, [enableReducedMotion, mergedConfig.scrollParallaxEnabled]);

  // Handle window resize
  const handleResize = useCallback(() => {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    setState(prev => ({ ...prev, windowWidth, windowHeight }));
    updateResponsiveSettings();
  }, []);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      pauseAnimation();
    } else if (!state.isAnimating && isVisible) {
      startAnimation();
    }
  }, [state.isAnimating, isVisible]);

  // Handle navigation button clicks
  const handleNavClick = useCallback((event: Event) => {
    const button = event.target as HTMLElement;
    const panelNumber = button.dataset.panel;
    
    if (panelNumber) {
      // Update active state
      elementsRef.current.navButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      // Trigger panel navigation
      navigateToPanel(parseInt(panelNumber));
      
      // Create special parallax effect
      createNavigationEffect(button);
    }
  }, []);

  // Update responsive settings based on screen size
  const updateResponsiveSettings = useCallback(() => {
    const { windowWidth } = state;
    const isMobile = windowWidth <= 768;
    const isTablet = windowWidth > 768 && windowWidth <= 1024;
    const isUltrawide = windowWidth >= 1920;

    let settings;
    if (isMobile && mergedConfig.responsive?.mobile) {
      settings = mergedConfig.responsive.mobile;
    } else if (isTablet && mergedConfig.responsive?.tablet) {
      settings = mergedConfig.responsive.tablet;
    } else if (isUltrawide && mergedConfig.responsive?.ultrawide) {
      settings = mergedConfig.responsive.ultrawide;
    } else if (mergedConfig.responsive?.desktop) {
      settings = mergedConfig.responsive.desktop;
    }

    if (settings && typeof document !== 'undefined') {
      if (settings.depthDistance) {
        document.documentElement.style.setProperty('--depth-distance', `${settings.depthDistance}px`);
      }
      if (settings.shadowOffset) {
        document.documentElement.style.setProperty('--shadow-offset', `${settings.shadowOffset}px`);
      }
      if (settings.textPerspective) {
        document.documentElement.style.setProperty('--text-perspective', `${settings.textPerspective}px`);
      }
    }
  }, [state.windowWidth, mergedConfig.responsive]);

  // Apply mouse parallax to elements
  const applyMouseParallax = useCallback((container: HTMLElement, offsetX: number, offsetY: number) => {
    const textElement = elementsRef.current.textElements.find(el => el.container === container);
    if (!textElement) return;

    if (textElement.foreground) {
      textElement.foreground.style.setProperty('--mouse-x', `${offsetX * 1}px`);
      textElement.foreground.style.setProperty('--mouse-y', `${offsetY * 1}px`);
    }

    if (textElement.shadow) {
      textElement.shadow.style.setProperty('--mouse-x', `${offsetX * 0.5}px`);
      textElement.shadow.style.setProperty('--mouse-y', `${offsetY * 0.5}px`);
    }

    if (textElement.background) {
      textElement.background.style.setProperty('--mouse-x', `${offsetX * -0.3}px`);
      textElement.background.style.setProperty('--mouse-y', `${offsetY * -0.3}px`);
    }

    container.classList.add('parallax-active');
  }, []);

  // Apply scroll parallax to elements
  const applyScrollParallax = useCallback((container: HTMLElement, scrollProgress: number, index: number) => {
    const scrollOffset = scrollProgress * 50 * (index % 3 - 1);
    const transform = `translateY(${scrollOffset}px)`;
    container.style.transform = transform;
  }, []);

  // Apply rotation to elements
  const applyRotation = useCallback((container: HTMLElement) => {
    container.style.setProperty('--rotation-x', `${state.rotationX}deg`);
    container.style.setProperty('--rotation-y', `${state.rotationY}deg`);
    container.classList.add('rotation-active');
  }, [state.rotationX, state.rotationY]);

  // Update parallax effects
  const updateParallaxEffects = useCallback(() => {
    if (enableReducedMotion) return;

    // Calculate mouse-based parallax offsets
    const mouseOffsetX = ((state.mouseX / state.windowWidth) - 0.5) * mergedConfig.parallaxIntensity * 100;
    const mouseOffsetY = ((state.mouseY / state.windowHeight) - 0.5) * mergedConfig.parallaxIntensity * 100;

    // Calculate scroll-based parallax
    const scrollProgress = state.scrollY / (document.documentElement.scrollHeight - state.windowHeight || 1);

    elementsRef.current.text3DContainers.forEach((container, index) => {
      const rect = container.getBoundingClientRect();
      const isVisible = rect.bottom >= 0 && rect.top <= state.windowHeight;

      if (!isVisible) return;

      // Apply mouse parallax
      if (mergedConfig.mouseFollowEnabled) {
        applyMouseParallax(container, mouseOffsetX, mouseOffsetY);
      }

      // Apply scroll parallax
      if (mergedConfig.scrollParallaxEnabled) {
        applyScrollParallax(container, scrollProgress, index);
      }

      // Apply rotation if enabled
      if (mergedConfig.rotationEnabled) {
        applyRotation(container);
      }
    });

    // Update feature items with depth-based parallax
    elementsRef.current.featureItems.forEach((item, index) => {
      const depth = parseInt(item.dataset.depth || '1');
      const depthMultiplier = depth * 0.1;

      const itemOffsetX = mouseOffsetX * depthMultiplier;
      const itemOffsetY = mouseOffsetY * depthMultiplier;

      item.style.transform = `translateZ(${depth * 5}px) translateX(${itemOffsetX}px) translateY(${itemOffsetY}px)`;
    });
  }, [
    enableReducedMotion,
    state.mouseX,
    state.mouseY,
    state.windowWidth,
    state.windowHeight,
    state.scrollY,
    mergedConfig.parallaxIntensity,
    mergedConfig.mouseFollowEnabled,
    mergedConfig.scrollParallaxEnabled,
    mergedConfig.rotationEnabled,
    applyMouseParallax,
    applyScrollParallax,
    applyRotation
  ]);

  // Auto rotation update
  const updateAutoRotation = useCallback(() => {
    if (!mergedConfig.autoRotation) return;

    const time = performance.now() * 0.001;
    const rotationY = Math.sin(time * mergedConfig.autoRotationSpeed) * 10;
    const rotationX = Math.cos(time * mergedConfig.autoRotationSpeed * 0.7) * 5;

    setState(prev => ({ ...prev, rotationX, rotationY }));
  }, [mergedConfig.autoRotation, mergedConfig.autoRotationSpeed]);

  // Main animation loop
  const animate = useCallback(() => {
    if (!state.isAnimating) return;

    updateParallaxEffects();

    if (mergedConfig.autoRotation) {
      updateAutoRotation();
    }

    const animationFrame = requestAnimationFrame(animate);
    setState(prev => ({ ...prev, animationFrame }));
  }, [state.isAnimating, updateParallaxEffects, updateAutoRotation, mergedConfig.autoRotation]);

  // Initialize bound methods
  useEffect(() => {
    boundMethodsRef.current = {
      handleMouseMove: throttle(handleMouseMove, mergedConfig.performance?.throttleMouseEvents || 16),
      handleScroll: throttle(handleScroll, mergedConfig.performance?.throttleScrollEvents || 16),
      handleResize: throttle(handleResize, mergedConfig.performance?.throttleResizeEvents || 250),
      handleVisibilityChange,
      handleNavClick,
      animate
    };
  }, [handleMouseMove, handleScroll, handleResize, handleVisibilityChange, handleNavClick, animate, throttle, mergedConfig.performance]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (state.isAnimating || enableReducedMotion) return;

    setState(prev => ({ ...prev, isAnimating: true }));
    animate();

    onAnimationStart?.(elementsRef.current.contentContainer!);
  }, [state.isAnimating, enableReducedMotion, animate, onAnimationStart]);

  // Pause animation
  const pauseAnimation = useCallback(() => {
    setState(prev => {
      if (prev.animationFrame) {
        cancelAnimationFrame(prev.animationFrame);
      }
      return { ...prev, isAnimating: false, animationFrame: null };
    });
  }, []);

  // Reset all transforms
  const resetAllTransforms = useCallback(() => {
    elementsRef.current.textElements.forEach(textElement => {
      textElement.container.style.transform = '';
      textElement.container.classList.remove('parallax-active', 'rotation-active');

      [textElement.foreground, textElement.shadow, textElement.background].forEach(layer => {
        if (layer) {
          layer.style.removeProperty('--mouse-x');
          layer.style.removeProperty('--mouse-y');
          layer.style.removeProperty('--rotation-x');
          layer.style.removeProperty('--rotation-y');
        }
      });
    });

    elementsRef.current.featureItems.forEach(item => {
      const depth = parseInt(item.dataset.depth || '1');
      item.style.transform = `translateZ(${depth * 5}px)`;
    });
  }, []);

  // Navigate to panel
  const navigateToPanel = useCallback((panelNumber: number) => {
    setState(prev => ({ ...prev, currentPanel: panelNumber }));
    
    const event = new CustomEvent('navigateToPanel', {
      detail: { panelNumber }
    });
    document.dispatchEvent(event);
  }, []);

  // Create navigation effect
  const createNavigationEffect = useCallback((button: HTMLElement) => {
    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    elementsRef.current.text3DContainers.forEach(container => {
      const containerRect = container.getBoundingClientRect();
      const distance = Math.sqrt(
        Math.pow(containerRect.left - centerX, 2) + 
        Math.pow(containerRect.top - centerY, 2)
      );

      if (distance < 300) {
        createTextWaveEffect(container, distance);
      }
    });
  }, []);

  // Create text wave effect
  const createTextWaveEffect = useCallback((container: HTMLElement, distance: number) => {
    const delay = distance * 2;
    const intensity = Math.max(0.2, 1 - distance / 300);

    setTimeout(() => {
      container.style.transform += ` scale(${1 + intensity * 0.1})`;
      
      setTimeout(() => {
        container.style.transform = container.style.transform.replace(/ scale\([^)]+\)/, '');
      }, 300);
    }, delay);
  }, []);

  // Set parallax intensity
  const setParallaxIntensity = useCallback((intensity: number) => {
    mergedConfig.parallaxIntensity = Math.max(0, Math.min(1, intensity));
  }, [mergedConfig]);

  // Toggle auto rotation
  const toggleAutoRotation = useCallback(() => {
    mergedConfig.autoRotation = !mergedConfig.autoRotation;
  }, [mergedConfig]);

  // Create global wave effect
  const createGlobalWaveEffect = useCallback((direction: 'left-to-right' | 'right-to-left' | 'center-out' = 'left-to-right') => {
    let containers = [...elementsRef.current.text3DContainers];

    if (direction === 'right-to-left') {
      containers.reverse();
    } else if (direction === 'center-out') {
      const mid = Math.floor(containers.length / 2);
      const firstHalf = containers.slice(0, mid).reverse();
      const secondHalf = containers.slice(mid);
      containers = [];
      for (let i = 0; i < Math.max(firstHalf.length, secondHalf.length); i++) {
        if (i < firstHalf.length) containers.push(firstHalf[i]);
        if (i < secondHalf.length) containers.push(secondHalf[i]);
      }
    }

    containers.forEach((container, index) => {
      setTimeout(() => {
        createTextWaveEffect(container, 0);
      }, index * 150);
    });
  }, [createTextWaveEffect]);

  // Get performance metrics
  const getPerformanceMetrics = useCallback(() => ({
    textContainers: elementsRef.current.text3DContainers.length,
    mousePosition: { x: state.mouseX, y: state.mouseY },
    scrollPosition: state.scrollY,
    rotationEnabled: mergedConfig.rotationEnabled,
    parallaxIntensity: mergedConfig.parallaxIntensity,
    isAnimating: state.isAnimating
  }), [state.mouseX, state.mouseY, state.scrollY, state.isAnimating, mergedConfig.rotationEnabled, mergedConfig.parallaxIntensity]);

  // Setup event listeners and initialization
  useEffect(() => {
    if (!isVisible || enableReducedMotion) return;

    const success = findElements();
    if (!success) return;

    // Setup event listeners
    const boundMethods = boundMethodsRef.current!;

    if (mergedConfig.mouseFollowEnabled) {
      document.addEventListener('mousemove', boundMethods.handleMouseMove, { passive: true });
    }

    if (mergedConfig.scrollParallaxEnabled) {
      window.addEventListener('scroll', boundMethods.handleScroll, { passive: true });
    }

    window.addEventListener('resize', boundMethods.handleResize);
    document.addEventListener('visibilitychange', boundMethods.handleVisibilityChange);

    elementsRef.current.navButtons.forEach(button => {
      button.addEventListener('click', boundMethods.handleNavClick);
    });

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        pauseAnimation();
        resetAllTransforms();
      } else {
        startAnimation();
      }
    };

    prefersReducedMotion.addEventListener('change', handleReducedMotionChange);

    if (!prefersReducedMotion.matches && !enableReducedMotion) {
      setState(prev => ({ ...prev, isInitialized: true }));
      updateResponsiveSettings();
      startAnimation();
    }

    return () => {
      pauseAnimation();

      document.removeEventListener('mousemove', boundMethods.handleMouseMove);
      window.removeEventListener('scroll', boundMethods.handleScroll);
      window.removeEventListener('resize', boundMethods.handleResize);
      document.removeEventListener('visibilitychange', boundMethods.handleVisibilityChange);

      prefersReducedMotion.removeEventListener('change', handleReducedMotionChange);

      elementsRef.current.navButtons.forEach(button => {
        button.removeEventListener('click', boundMethods.handleNavClick);
      });

      resetAllTransforms();
    };
  }, [isVisible, enableReducedMotion, findElements, startAnimation, pauseAnimation, resetAllTransforms, updateResponsiveSettings, mergedConfig.mouseFollowEnabled, mergedConfig.scrollParallaxEnabled]);

  // Handle animation complete
  useEffect(() => {
    if (state.isInitialized && onAnimationComplete) {
      onAnimationComplete();
    }
  }, [state.isInitialized, onAnimationComplete]);

  return {
    startAnimation,
    pauseAnimation,
    resetAllTransforms,
    setParallaxIntensity,
    toggleAutoRotation,
    createGlobalWaveEffect,
    navigateToPanel,
    getPerformanceMetrics,
    state
  };
}