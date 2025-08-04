'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './PhotoZoomBackground.module.css';
import { PhotoZoomConfig, PhotoZoomState } from './types';

interface PhotoZoomBackgroundProps {
  config?: PhotoZoomConfig;
  enableReducedMotion?: boolean;
}

const defaultConfig: Required<PhotoZoomConfig> = {
  maxZoom: 1.5,
  minZoom: 1.0,
  zoomSensitivity: 0.8,
  parallaxIntensity: 0.4,
  blurIntensity: 5,
  layerCount: 3,
  photoUrls: [
    // Fallback gradients as data URLs - these can be replaced with actual photo URLs
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZGllbnQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA2NmNjO3N0b3Atb3BhY2l0eTowLjgiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iNTAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA5OWZmO3N0b3Atb3BhY2l0eTowLjYiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzAwY2NmZjtzdG9wLW9wYWNpdHk6MC44IiAvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9InVybCgjZ3JhZGllbnQpIiAvPgo8L3N2Zz4K',
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxyYWRpYWxHcmFkaWVudCBpZD0icmFkaWFsR3JhZGllbnQiIGN4PSI1MCUiIGN5PSI1MCUiIHI9IjUwJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM0ZWNkYzQ7c3RvcC1vcGFjaXR5OjAuNiIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwMDk5Y2M7c3RvcC1vcGFjaXR5OjAuOCIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA2NmZmO3N0b3Atb3BhY2l0eTowLjQiIC8+CiAgICA8L3JhZGlhbEdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0idXJsKCNyYWRpYWxHcmFkaWVudCkiIC8+Cjwvc3ZnPgo=',
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZGlhZ29uYWxHcmFkaWVudCIgeDE9IjAlIiB5MT0iMTAwJSIgeDI9IjEwMCUiIHkyPSIwJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNmZjZiNmI7c3RvcC1vcGFjaXR5OjAuNSIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMyZDFiNjk7c3RvcC1vcGFjaXR5OjAuNyIgLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMGEwYTBhO3N0b3Atb3BhY2l0eTowLjYiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0idXJsKCNkaWFnb25hbEdyYWRpZW50KSIgLz4KPC9zdmc+Cg=='
  ],
  fallbackGradients: [
    'linear-gradient(135deg, #00d4ff, #0099cc)',
    'radial-gradient(circle, #4ecdc4, #0099cc)',
    'linear-gradient(225deg, #ff6b6b, #2d1b69)'
  ],
  enableMouseParallax: true,
  mobileOptimizations: true,
  touchOptimizations: true
};

const PhotoZoomBackground: React.FC<PhotoZoomBackgroundProps> = ({
  config = {},
  enableReducedMotion = false
}) => {
  const [state, setState] = useState<PhotoZoomState>({
    scrollProgress: 0,
    currentZoom: 1,
    isAnimating: false,
    mouseX: 0,
    mouseY: 0,
    documentHeight: 0,
    viewportHeight: 0
  });

  const [photosLoaded, setPhotosLoaded] = useState<boolean[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollTimeRef = useRef<number>(0);

  const mergedConfig = { ...defaultConfig, ...config };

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

  // Update zoom based on scroll progress
  const updateZoom = useCallback(() => {
    const targetZoom = mergedConfig.minZoom + 
      (state.scrollProgress * (mergedConfig.maxZoom - mergedConfig.minZoom));
    
    // Smooth interpolation
    const zoomDiff = targetZoom - state.currentZoom;
    const newZoom = state.currentZoom + zoomDiff * 0.05;
    
    setState(prev => ({ ...prev, currentZoom: newZoom }));
    
    // Update CSS custom properties
    document.documentElement.style.setProperty('--zoom-scale', newZoom.toString());
    
    return newZoom;
  }, [state.scrollProgress, state.currentZoom, mergedConfig.minZoom, mergedConfig.maxZoom]);

  // Update parallax effects
  const updateParallax = useCallback(() => {
    if (!mergedConfig.enableMouseParallax) return;
    
    // Mouse-based parallax
    const mouseParallaxX = (state.mouseX - window.innerWidth / 2) * 0.02;
    const mouseParallaxY = (state.mouseY - window.innerHeight / 2) * 0.02;
    
    // Scroll-based offset
    const scrollOffset = state.scrollProgress * 50;
    
    // Update CSS custom properties for additional effects
    document.documentElement.style.setProperty('--zoom-offset-x', `${mouseParallaxX}px`);
    document.documentElement.style.setProperty('--zoom-offset-y', `${mouseParallaxY}px`);
    
    // Apply different offsets to each layer for depth
    const layers = containerRef.current?.querySelectorAll(`.${styles.photoLayer}`);
    layers?.forEach((layer, index) => {
      const layerMultiplier = 1 + (index * 0.3);
      const offsetX = mouseParallaxX * layerMultiplier + (scrollOffset * (index + 1) * 0.1);
      const offsetY = mouseParallaxY * layerMultiplier - (scrollOffset * (index + 1) * 0.2);
      
      (layer as HTMLElement).style.transform = `
        scale(${state.currentZoom * (1 - index * 0.1)})
        translateX(${offsetX}px)
        translateY(${offsetY}px)
      `;
    });
  }, [state.mouseX, state.mouseY, state.scrollProgress, state.currentZoom, mergedConfig.enableMouseParallax]);

  // Update blur effects
  const updateBlur = useCallback(() => {
    // Progressive blur based on scroll
    const blurAmount = state.scrollProgress * mergedConfig.blurIntensity;
    document.documentElement.style.setProperty('--blur-amount', `${blurAmount}px`);
    
    // Different blur amounts for each layer
    const layers = containerRef.current?.querySelectorAll(`.${styles.photoLayer}`);
    layers?.forEach((layer, index) => {
      const layerBlur = blurAmount * (index + 1) * 0.5;
      (layer as HTMLElement).style.filter = `blur(${layerBlur}px)`;
    });
  }, [state.scrollProgress, mergedConfig.blurIntensity]);

  // Animation loop
  const animate = useCallback(() => {
    if (!state.isAnimating) return;
    
    updateZoom();
    updateParallax();
    updateBlur();
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [state.isAnimating, updateZoom, updateParallax, updateBlur]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (enableReducedMotion) {
      // Set static zoom for reduced motion
      setState(prev => ({ ...prev, currentZoom: 1.2, isAnimating: false }));
      document.documentElement.style.setProperty('--zoom-scale', '1.2');
      document.documentElement.style.setProperty('--zoom-offset-x', '0px');
      document.documentElement.style.setProperty('--zoom-offset-y', '0px');
      document.documentElement.style.setProperty('--blur-amount', '0px');
      return;
    }
    
    setState(prev => ({ ...prev, isAnimating: true }));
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

  // Handle scroll event
  const handleScroll = useCallback(() => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const maxScroll = state.documentHeight - state.viewportHeight;
    
    if (maxScroll <= 0) return;
    
    const scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
    
    setState(prev => ({ ...prev, scrollProgress }));
    lastScrollTimeRef.current = performance.now();
  }, [state.documentHeight, state.viewportHeight]);

  // Handle mouse movement
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!mergedConfig.enableMouseParallax) return;
    
    setState(prev => ({
      ...prev,
      mouseX: event.clientX,
      mouseY: event.clientY
    }));
  }, [mergedConfig.enableMouseParallax]);

  // Handle resize
  const handleResize = useCallback(() => {
    calculateDimensions();
    handleScroll(); // Recalculate scroll progress
  }, [calculateDimensions, handleScroll]);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      stopAnimation();
    } else if (!state.isAnimating) {
      startAnimation();
    }
  }, [stopAnimation, startAnimation, state.isAnimating]);

  // Load photos
  const loadPhotos = useCallback(() => {
    const loadStates = new Array(mergedConfig.layerCount).fill(false);
    setPhotosLoaded(loadStates);
    
    mergedConfig.photoUrls.slice(0, mergedConfig.layerCount).forEach((url, index) => {
      const img = new Image();
      img.onload = () => {
        setPhotosLoaded(prev => {
          const newStates = [...prev];
          newStates[index] = true;
          return newStates;
        });
      };
      img.onerror = () => {
        // Still mark as loaded to show fallback
        setPhotosLoaded(prev => {
          const newStates = [...prev];
          newStates[index] = true;
          return newStates;
        });
      };
      img.src = url;
    });
  }, [mergedConfig.photoUrls, mergedConfig.layerCount]);

  // Throttled event handlers
  const throttleRef = useRef<{ [key: string]: NodeJS.Timeout | null }>({});
  
  const throttledHandleScroll = useCallback(() => {
    if (throttleRef.current.scroll) return;
    
    throttleRef.current.scroll = setTimeout(() => {
      handleScroll();
      throttleRef.current.scroll = null;
    }, 16); // ~60fps
  }, [handleScroll]);

  const throttledHandleMouseMove = useCallback((event: MouseEvent) => {
    if (throttleRef.current.mouse) return;
    
    throttleRef.current.mouse = setTimeout(() => {
      handleMouseMove(event);
      throttleRef.current.mouse = null;
    }, 32); // ~30fps for mouse
  }, [handleMouseMove]);

  // Setup event listeners
  useEffect(() => {
    calculateDimensions();
    loadPhotos();
    
    const handleScrollEvent = () => throttledHandleScroll();
    const handleMouseMoveEvent = (e: MouseEvent) => throttledHandleMouseMove(e);
    const handleResizeEvent = () => handleResize();
    const handleVisibilityChangeEvent = () => handleVisibilityChange();
    
    window.addEventListener('scroll', handleScrollEvent, { passive: true });
    if (mergedConfig.enableMouseParallax) {
      window.addEventListener('mousemove', handleMouseMoveEvent, { passive: true });
    }
    window.addEventListener('resize', handleResizeEvent);
    document.addEventListener('visibilitychange', handleVisibilityChangeEvent);
    
    // Support for reduced motion changes
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stopAnimation();
      } else {
        startAnimation();
      }
    };
    
    prefersReducedMotion.addEventListener('change', handleMotionChange);
    
    return () => {
      window.removeEventListener('scroll', handleScrollEvent);
      if (mergedConfig.enableMouseParallax) {
        window.removeEventListener('mousemove', handleMouseMoveEvent);
      }
      window.removeEventListener('resize', handleResizeEvent);
      document.removeEventListener('visibilitychange', handleVisibilityChangeEvent);
      prefersReducedMotion.removeEventListener('change', handleMotionChange);
      
      Object.values(throttleRef.current).forEach(timeout => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, [
    calculateDimensions, 
    loadPhotos, 
    throttledHandleScroll, 
    throttledHandleMouseMove, 
    handleResize, 
    handleVisibilityChange, 
    mergedConfig.enableMouseParallax, 
    startAnimation, 
    stopAnimation
  ]);

  // Start animation when component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      startAnimation();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [startAnimation]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopAnimation();
      Object.values(throttleRef.current).forEach(timeout => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, [stopAnimation]);

  // Render photo layers
  const renderPhotoLayers = () => {
    return Array.from({ length: mergedConfig.layerCount }, (_, index) => {
      const layerClass = `${styles.photoLayer} ${styles[`photoLayer${index + 1}`]}`;
      const isLoaded = photosLoaded[index];
      const photoUrl = mergedConfig.photoUrls[index];
      const fallbackGradient = mergedConfig.fallbackGradients[index];
      
      return (
        <div
          key={index}
          className={`${layerClass} ${isLoaded ? styles.photoLoaded : styles.photoLoading}`}
          style={{
            backgroundImage: photoUrl ? `url(${photoUrl})` : fallbackGradient
          }}
        />
      );
    });
  };

  return (
    <div className={styles.backgroundContainer} ref={containerRef}>
      <div className={styles.photoZoom}>
        {renderPhotoLayers()}
      </div>
    </div>
  );
};

export default PhotoZoomBackground;