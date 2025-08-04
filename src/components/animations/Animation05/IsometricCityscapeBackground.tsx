'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { IsometricCityscapeConfig, CityscapeState, BuildingState } from './types';
import styles from './IsometricCityscapeBackground.module.css';

const defaultConfig: IsometricCityscapeConfig = {
  parallaxIntensity: 0.3,
  scrollThrottle: 16,
  buildingMovementSpeed: 0.5,
  colorShiftSpeed: 0.002,
  depthLayers: 3,
  buildingCount: 8,
  mouseParallax: true,
  scrollParallax: true
};

interface IsometricCityscapeBackgroundProps {
  config?: IsometricCityscapeConfig;
  enableReducedMotion?: boolean;
}

const IsometricCityscapeBackground: React.FC<IsometricCityscapeBackgroundProps> = ({
  config = {},
  enableReducedMotion = false
}) => {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const cityscapeRef = useRef<HTMLDivElement>(null);
  const buildingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stateRef = useRef<CityscapeState>({
    scrollY: 0,
    isAnimating: false,
    animationFrame: null,
    lastScrollTime: 0,
    colorHue: 0,
    mouseX: 0,
    mouseY: 0
  });
  const buildingStatesRef = useRef<BuildingState[]>([]);

  const cityscapeConfig = { ...defaultConfig, ...config };

  // Throttle utility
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

  // Initialize building states
  const initializeBuildingStates = useCallback(() => {
    buildingStatesRef.current = Array.from({ length: cityscapeConfig.buildingCount }, (_, index) => ({
      originalTransform: '',
      buildingIndex: index,
      depth: Math.floor(index / (cityscapeConfig.buildingCount / cityscapeConfig.depthLayers)),
      moveSpeed: (Math.random() * 0.5 + 0.5) * cityscapeConfig.buildingMovementSpeed,
      floatOffset: Math.random() * Math.PI * 2,
      colorOffset: Math.random() * 360
    }));
  }, [cityscapeConfig.buildingCount, cityscapeConfig.depthLayers, cityscapeConfig.buildingMovementSpeed]);

  // Update building animations
  const updateBuildingAnimations = useCallback((currentTime: number) => {
    buildingRefs.current.forEach((building, index) => {
      if (!building) return;

      const state = buildingStatesRef.current[index];
      if (!state) return;

      // Calculate floating movement
      const floatY = Math.sin(currentTime * 0.001 * state.moveSpeed + state.floatOffset) * 5;
      
      // Calculate horizontal drift
      const driftX = Math.cos(currentTime * 0.0005 * state.moveSpeed) * 10;
      
      // Calculate color shift
      const hue = (stateRef.current.colorHue * 360 + state.colorOffset) % 360;
      
      // Apply transforms based on depth layer
      const depthMultiplier = 1 + state.depth * 0.2;
      const scaleMultiplier = 1 - state.depth * 0.1;
      
      // Update building transform (preserve original isometric rotation)
      const baseTransform = building.style.transform || getComputedStyle(building).transform;
      building.style.transform = `${baseTransform} translateY(${floatY}px) translateX(${driftX}px) scale(${scaleMultiplier})`;
      
      // Update color effects
      building.style.filter = `
        hue-rotate(${hue}deg)
        brightness(${1 + Math.sin(currentTime * 0.002 + state.floatOffset) * 0.2})
        saturate(${1.2 + Math.cos(currentTime * 0.003 + state.colorOffset) * 0.3})
      `;
      
      // Update glow intensity
      const glowIntensity = 0.2 + Math.sin(currentTime * 0.004 + state.floatOffset) * 0.1;
      building.style.boxShadow = `
        0 0 20px rgba(0, 255, 255, ${glowIntensity}),
        inset 0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.5})
      `;
    });
  }, []);

  // Update parallax effect
  const updateParallax = useCallback(() => {
    const parallaxOffset = stateRef.current.scrollY * cityscapeConfig.parallaxIntensity;
    
    // Update CSS custom property for smooth transform
    document.documentElement.style.setProperty('--parallax-offset', `${parallaxOffset}px`);
    
    // Apply mouse parallax if enabled
    if (cityscapeConfig.mouseParallax && cityscapeRef.current) {
      const mouseParallaxX = stateRef.current.mouseX * 20;
      const mouseParallaxY = stateRef.current.mouseY * 10;
      
      cityscapeRef.current.style.transform = `
        translateX(calc(-50% + ${mouseParallaxX}px))
        translateY(calc(var(--parallax-offset) + ${mouseParallaxY}px))
      `;
    }
  }, [cityscapeConfig.parallaxIntensity, cityscapeConfig.mouseParallax]);

  // Main animation loop
  const animate = useCallback(() => {
    if (!stateRef.current.isAnimating) return;
    
    const currentTime = performance.now();
    
    // Update color hue
    stateRef.current.colorHue += cityscapeConfig.colorShiftSpeed;
    if (stateRef.current.colorHue > 1) stateRef.current.colorHue = 0;
    
    // Update building animations
    updateBuildingAnimations(currentTime);
    
    // Update parallax effect
    updateParallax();
    
    stateRef.current.animationFrame = requestAnimationFrame(animate);
  }, [cityscapeConfig.colorShiftSpeed, updateBuildingAnimations, updateParallax]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (stateRef.current.isAnimating || enableReducedMotion) return;
    
    stateRef.current.isAnimating = true;
    animate();
  }, [animate, enableReducedMotion]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    stateRef.current.isAnimating = false;
    
    if (stateRef.current.animationFrame) {
      cancelAnimationFrame(stateRef.current.animationFrame);
      stateRef.current.animationFrame = null;
    }
  }, []);

  // Handle scroll
  const handleScroll = useCallback(
    throttle(() => {
      if (cityscapeConfig.scrollParallax) {
        stateRef.current.scrollY = window.pageYOffset || document.documentElement.scrollTop;
        stateRef.current.lastScrollTime = performance.now();
      }
    }, cityscapeConfig.scrollThrottle),
    [cityscapeConfig.scrollParallax, cityscapeConfig.scrollThrottle]
  );

  // Handle mouse move
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!cityscapeConfig.mouseParallax || !stateRef.current.isAnimating) return;
    
    const { clientX, clientY } = event;
    const { innerWidth, innerHeight } = window;
    
    // Calculate mouse position as percentage
    stateRef.current.mouseX = (clientX / innerWidth - 0.5) * 2;
    stateRef.current.mouseY = (clientY / innerHeight - 0.5) * 2;
  }, [cityscapeConfig.mouseParallax]);

  // Handle visibility change
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      stopAnimation();
    } else if (!stateRef.current.isAnimating) {
      startAnimation();
    }
  }, [startAnimation, stopAnimation]);

  // Setup event listeners
  useEffect(() => {
    if (enableReducedMotion) return;

    const scrollHandler = handleScroll;
    const mouseHandler = handleMouseMove;
    const visibilityHandler = handleVisibilityChange;

    window.addEventListener('scroll', scrollHandler, { passive: true });
    window.addEventListener('mousemove', mouseHandler, { passive: true });
    document.addEventListener('visibilitychange', visibilityHandler);

    return () => {
      window.removeEventListener('scroll', scrollHandler);
      window.removeEventListener('mousemove', mouseHandler);
      document.removeEventListener('visibilitychange', visibilityHandler);
    };
  }, [handleScroll, handleMouseMove, handleVisibilityChange, enableReducedMotion]);

  // Initialize and start animation
  useEffect(() => {
    initializeBuildingStates();
    
    if (!enableReducedMotion) {
      startAnimation();
    }

    return () => {
      stopAnimation();
    };
  }, [initializeBuildingStates, startAnimation, stopAnimation, enableReducedMotion]);

  // Set building ref
  const setBuildingRef = useCallback((index: number) => (ref: HTMLDivElement | null) => {
    buildingRefs.current[index] = ref;
  }, []);

  // Update CSS custom properties
  useEffect(() => {
    document.documentElement.style.setProperty('--building-primary', '#1a1a2e');
    document.documentElement.style.setProperty('--building-secondary', '#16213e');
    document.documentElement.style.setProperty('--building-accent', '#0f3460');
    document.documentElement.style.setProperty('--building-glow', '#00ffff');
    document.documentElement.style.setProperty('--building-windows', '#ffff00');
  }, []);

  return (
    <div className={styles.backgroundContainer} ref={backgroundRef}>
      <div className={styles.cityscape} ref={cityscapeRef}>
        {Array.from({ length: cityscapeConfig.buildingCount }, (_, index) => (
          <div
            key={index}
            ref={setBuildingRef(index)}
            className={`${styles.building} ${styles[`building${index + 1}` as keyof typeof styles]}`}
            data-building-index={index}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
};

export default IsometricCityscapeBackground;