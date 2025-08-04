import React, { useEffect, useRef, useCallback, useState } from 'react';
import { 
  WaterRippleBackgroundProps, 
  WaterRippleConfig, 
  WaterRippleState, 
  Ripple, 
  CanvasState 
} from './types';
import styles from './WaterRippleBackground.module.css';

const defaultConfig: WaterRippleConfig = {
  sensitivity: 0.8,
  dampening: 0.98,
  rippleRadius: 3,
  rippleSpeed: 0.25,
  maxRipples: 20,
  autoRipples: true,
  autoRippleInterval: 3000,
  colorIntensity: 0.4,
  waterColors: {
    base: '#1e3a8a',
    surface: '#3b82f6',
    ripple: 'rgba(147, 197, 253, 0.8)'
  }
};

const WaterRippleBackground: React.FC<WaterRippleBackgroundProps> = ({
  config = {},
  className = '',
  onRippleCreate,
  'data-testid': testId = 'water-ripple-background'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundContainerRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationFrameRef = useRef<number | undefined>();
  const autoRippleTimeoutRef = useRef<NodeJS.Timeout | undefined>();

  const [state, setState] = useState<WaterRippleState>({
    isAnimating: false,
    canvasState: {
      width: 0,
      height: 0,
      mouseX: 0,
      mouseY: 0,
      isMouseDown: false,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    },
    ripples: [],
    lastInteractionTime: 0,
    autoRippleTimeout: null,
    animationFrame: null
  });

  const mergedConfig = { ...defaultConfig, ...config };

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

  // Setup canvas dimensions and context
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const devicePixelRatio = window.devicePixelRatio || 1;
    
    const width = rect.width * devicePixelRatio;
    const height = rect.height * devicePixelRatio;
    
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(devicePixelRatio, devicePixelRatio);
      ctxRef.current = ctx;
    }

    setState(prev => ({
      ...prev,
      canvasState: {
        ...prev.canvasState,
        width,
        height,
        devicePixelRatio
      }
    }));

    clearCanvas();
  }, []);

  // Clear canvas
  const clearCanvas = useCallback(() => {
    const ctx = ctxRef.current;
    const { canvasState } = state;
    
    if (ctx) {
      ctx.clearRect(0, 0, canvasState.width / canvasState.devicePixelRatio, canvasState.height / canvasState.devicePixelRatio);
    }
  }, [state]);

  // Generate ripple color
  const generateRippleColor = useCallback((): string => {
    const hue = 200 + Math.random() * 60; // Blue to cyan range
    const saturation = 60 + Math.random() * 40;
    const lightness = 50 + Math.random() * 30;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }, []);

  // Create ripple
  const createRipple = useCallback((x: number, y: number, size: 'small' | 'medium' | 'large' = 'medium') => {
    setState(prev => {
      const newRipples = [...prev.ripples];
      
      // Remove oldest ripples if we exceed max
      if (newRipples.length >= mergedConfig.maxRipples!) {
        newRipples.shift();
      }
      
      const sizeMultipliers = {
        small: 0.5,
        medium: 1,
        large: 1.5
      };
      
      const ripple: Ripple = {
        x: x / prev.canvasState.devicePixelRatio,
        y: y / prev.canvasState.devicePixelRatio,
        radius: 0,
        maxRadius: 150 * sizeMultipliers[size],
        speed: mergedConfig.rippleSpeed! * (0.8 + Math.random() * 0.4),
        opacity: 0.8,
        age: 0,
        color: generateRippleColor(),
        size
      };
      
      newRipples.push(ripple);
      
      onRippleCreate?.(x, y, size);
      
      return {
        ...prev,
        ripples: newRipples,
        lastInteractionTime: performance.now()
      };
    });
  }, [mergedConfig.maxRipples, mergedConfig.rippleSpeed, generateRippleColor, onRippleCreate]);

  // Trigger background effect
  const triggerBackgroundEffect = useCallback(() => {
    const container = backgroundContainerRef.current;
    if (container) {
      container.classList.add(styles.rippleActive);
      setTimeout(() => {
        container.classList.remove(styles.rippleActive);
      }, 500);
    }
  }, []);

  // Mouse event handlers
  const handleMouseMove = useCallback(throttle((event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * state.canvasState.devicePixelRatio;
    const y = (event.clientY - rect.top) * state.canvasState.devicePixelRatio;
    
    setState(prev => ({
      ...prev,
      canvasState: {
        ...prev.canvasState,
        mouseX: x,
        mouseY: y
      }
    }));
    
    if (state.canvasState.isMouseDown) {
      createRipple(x, y, 'small');
    }
  }, 16), [throttle, state.canvasState.devicePixelRatio, state.canvasState.isMouseDown, createRipple]);

  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * state.canvasState.devicePixelRatio;
    const y = (event.clientY - rect.top) * state.canvasState.devicePixelRatio;
    
    setState(prev => ({
      ...prev,
      canvasState: {
        ...prev.canvasState,
        isMouseDown: true
      }
    }));
    
    createRipple(x, y, 'medium');
    triggerBackgroundEffect();
  }, [state.canvasState.devicePixelRatio, createRipple, triggerBackgroundEffect]);

  const handleMouseUp = useCallback(() => {
    setState(prev => ({
      ...prev,
      canvasState: {
        ...prev.canvasState,
        isMouseDown: false
      }
    }));
  }, []);

  // Touch event handlers
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || event.touches.length === 0) return;

    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = (touch.clientX - rect.left) * state.canvasState.devicePixelRatio;
    const y = (touch.clientY - rect.top) * state.canvasState.devicePixelRatio;
    
    createRipple(x, y, 'large');
    triggerBackgroundEffect();
  }, [state.canvasState.devicePixelRatio, createRipple, triggerBackgroundEffect]);

  const handleTouchMove = useCallback(throttle((event: React.TouchEvent) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || event.touches.length === 0) return;

    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = (touch.clientX - rect.left) * state.canvasState.devicePixelRatio;
    const y = (touch.clientY - rect.top) * state.canvasState.devicePixelRatio;
    
    createRipple(x, y, 'small');
  }, 16), [throttle, state.canvasState.devicePixelRatio, createRipple]);

  const handleTouchEnd = useCallback((event: React.TouchEvent) => {
    if (event.changedTouches.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const touch = event.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const x = (touch.clientX - rect.left) * state.canvasState.devicePixelRatio;
    const y = (touch.clientY - rect.top) * state.canvasState.devicePixelRatio;
    
    createRipple(x, y, 'medium');
  }, [state.canvasState.devicePixelRatio, createRipple]);

  // Resize handler
  const handleResize = useCallback(throttle(() => {
    setupCanvas();
  }, 250), [throttle, setupCanvas]);

  // Update ripples
  const updateRipples = useCallback(() => {
    setState(prev => ({
      ...prev,
      ripples: prev.ripples.filter(ripple => {
        ripple.age++;
        ripple.radius += ripple.speed;
        ripple.opacity = Math.max(0, 0.8 * (1 - ripple.radius / ripple.maxRadius));
        
        return ripple.radius < ripple.maxRadius && ripple.opacity > 0.01;
      })
    }));
  }, []);

  // Render ripples
  const renderRipples = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    ctx.save();
    
    state.ripples.forEach(ripple => {
      ctx.globalAlpha = ripple.opacity * mergedConfig.colorIntensity!;
      ctx.strokeStyle = ripple.color;
      ctx.lineWidth = ripple.size === 'large' ? 3 : ripple.size === 'medium' ? 2 : 1;
      
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner ripple for more depth
      if (ripple.radius > 10) {
        ctx.globalAlpha = ripple.opacity * 0.3;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    
    ctx.restore();
  }, [state.ripples, mergedConfig.colorIntensity]);

  // Animation loop
  const animate = useCallback(() => {
    if (!state.isAnimating) return;
    
    clearCanvas();
    updateRipples();
    renderRipples();
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [state.isAnimating, clearCanvas, updateRipples, renderRipples]);

  // Start animation
  const startAnimation = useCallback(() => {
    setState(prev => ({ ...prev, isAnimating: true }));
  }, []);

  // Pause animation
  const pauseAnimation = useCallback(() => {
    setState(prev => ({ ...prev, isAnimating: false }));
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }
  }, []);

  // Start auto ripples
  const startAutoRipples = useCallback(() => {
    if (!mergedConfig.autoRipples) return;

    const createAutoRipple = () => {
      if (!state.isAnimating) return;
      
      // Only create auto ripples if no recent interaction
      const timeSinceInteraction = performance.now() - state.lastInteractionTime;
      if (timeSinceInteraction > 2000) {
        const x = Math.random() * (state.canvasState.width / state.canvasState.devicePixelRatio);
        const y = Math.random() * (state.canvasState.height / state.canvasState.devicePixelRatio);
        
        createRipple(
          x * state.canvasState.devicePixelRatio,
          y * state.canvasState.devicePixelRatio,
          Math.random() > 0.7 ? 'large' : 'medium'
        );
      }
      
      // Schedule next auto ripple with random interval
      const nextInterval = mergedConfig.autoRippleInterval! + (Math.random() - 0.5) * 2000;
      autoRippleTimeoutRef.current = setTimeout(createAutoRipple, nextInterval);
    };
    
    autoRippleTimeoutRef.current = setTimeout(createAutoRipple, mergedConfig.autoRippleInterval);
  }, [mergedConfig.autoRipples, mergedConfig.autoRippleInterval, state.isAnimating, state.lastInteractionTime, state.canvasState, createRipple]);

  // Stop auto ripples
  const stopAutoRipples = useCallback(() => {
    if (autoRippleTimeoutRef.current) {
      clearTimeout(autoRippleTimeoutRef.current);
      autoRippleTimeoutRef.current = undefined;
    }
  }, []);

  // Create ripple pattern
  const createRipplePattern = useCallback((pattern: 'circle' | 'spiral' | 'wave' = 'circle', centerX?: number, centerY?: number) => {
    const patternX = centerX || state.canvasState.width / (2 * state.canvasState.devicePixelRatio);
    const patternY = centerY || state.canvasState.height / (2 * state.canvasState.devicePixelRatio);
    
    switch (pattern) {
      case 'circle':
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const distance = 100;
          const x = patternX + Math.cos(angle) * distance;
          const y = patternY + Math.sin(angle) * distance;
          
          setTimeout(() => {
            createRipple(x * state.canvasState.devicePixelRatio, y * state.canvasState.devicePixelRatio, 'medium');
          }, i * 150);
        }
        break;
        
      case 'spiral':
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 4;
          const distance = i * 10;
          const x = patternX + Math.cos(angle) * distance;
          const y = patternY + Math.sin(angle) * distance;
          
          setTimeout(() => {
            createRipple(x * state.canvasState.devicePixelRatio, y * state.canvasState.devicePixelRatio, 'small');
          }, i * 100);
        }
        break;
        
      case 'wave':
        for (let i = 0; i < 10; i++) {
          const x = (i / 9) * (state.canvasState.width / state.canvasState.devicePixelRatio);
          const y = patternY + Math.sin((i / 9) * Math.PI * 2) * 50;
          
          setTimeout(() => {
            createRipple(x * state.canvasState.devicePixelRatio, y * state.canvasState.devicePixelRatio, 'medium');
          }, i * 80);
        }
        break;
    }
  }, [state.canvasState, createRipple]);

  // Handle visibility change
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      pauseAnimation();
      stopAutoRipples();
    } else {
      startAnimation();
      if (mergedConfig.autoRipples) {
        startAutoRipples();
      }
    }
  }, [pauseAnimation, stopAutoRipples, startAnimation, mergedConfig.autoRipples, startAutoRipples]);

  // Setup canvas on mount and resize
  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [setupCanvas, handleResize]);

  // Start animation and auto ripples on mount
  useEffect(() => {
    startAnimation();
    
    if (mergedConfig.autoRipples) {
      startAutoRipples();
    }
    
    // Visibility change listener
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Reduced motion support
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        pauseAnimation();
        stopAutoRipples();
      } else {
        startAnimation();
        if (mergedConfig.autoRipples) {
          startAutoRipples();
        }
      }
    };
    
    prefersReducedMotion.addEventListener('change', handleReducedMotionChange);
    
    if (prefersReducedMotion.matches) {
      pauseAnimation();
      stopAutoRipples();
    }
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      prefersReducedMotion.removeEventListener('change', handleReducedMotionChange);
    };
  }, [
    startAnimation, 
    mergedConfig.autoRipples, 
    startAutoRipples, 
    handleVisibilityChange, 
    pauseAnimation, 
    stopAutoRipples
  ]);

  // Animation loop effect
  useEffect(() => {
    if (state.isAnimating) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [state.isAnimating, animate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      pauseAnimation();
      stopAutoRipples();
    };
  }, [pauseAnimation, stopAutoRipples]);

  return (
    <div 
      ref={backgroundContainerRef}
      className={`${styles.backgroundContainer} ${className}`}
      data-testid={testId}
    >
      <canvas
        ref={canvasRef}
        className={styles.rippleCanvas}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid={`${testId}-canvas`}
      />
      <div className={styles.waterOverlay} />
    </div>
  );
};

export default WaterRippleBackground;