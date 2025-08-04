'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { GradientBackgroundConfig, GradientState, GradientWave } from './types';
import styles from './DynamicGradientBackground.module.css';

const defaultConfig: Required<GradientBackgroundConfig> = {
  scrollResponseSpeed: 0.3,
  colorShiftSpeed: 0.02,
  waveAmplitude: 0.5,
  autoColorShift: true,
  hueRotationSpeed: 1,
  gradientLayers: 3,
  enableWaves: true,
  waveCount: 3
};

interface DynamicGradientBackgroundProps {
  config?: Partial<GradientBackgroundConfig>;
  className?: string;
  onColorShift?: (hue: number) => void;
}

const DynamicGradientBackground = React.forwardRef<HTMLDivElement, DynamicGradientBackgroundProps>(({
  config = {},
  className = '',
  onColorShift
}, ref) => {
  const mergedConfig = { ...defaultConfig, ...config };
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Handle ref properly - use callback ref to ensure we get the element reference
  const combinedRef = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  }, [ref]);
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>(Date.now());

  const [state, setState] = useState<GradientState>({
    hue: 180,
    saturation: 70,
    lightness: 50,
    waves: [],
    scrollOffset: 0,
    time: 0,
    isShifting: false
  });

  // Initialize gradient waves
  const initializeWaves = useCallback(() => {
    const waves: GradientWave[] = [];
    
    for (let i = 0; i < mergedConfig.waveCount; i++) {
      waves.push({
        id: `wave_${i}`,
        amplitude: (mergedConfig.waveAmplitude * (1 + i * 0.3)) * 50,
        frequency: 0.01 + i * 0.005,
        phase: (i * Math.PI) / mergedConfig.waveCount,
        speed: 0.5 + i * 0.2,
        color: `hsl(${180 + i * 30}, 70%, ${50 + i * 10}%)`,
        opacity: 0.3 - i * 0.05
      });
    }

    setState(prev => ({ ...prev, waves }));
  }, [mergedConfig.waveCount, mergedConfig.waveAmplitude]);

  // Update scroll offset
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const scrollOffset = scrollY * mergedConfig.scrollResponseSpeed;
    
    setState(prev => ({ ...prev, scrollOffset }));
  }, [mergedConfig.scrollResponseSpeed]);

  // Generate CSS gradient string
  const generateGradient = useCallback((baseHue: number, waves: GradientWave[], time: number, scrollOffset: number) => {
    const gradients: string[] = [];

    // Base gradient layer
    const baseGradient = `linear-gradient(135deg, 
      hsl(${baseHue}, 70%, 20%) 0%, 
      hsl(${baseHue + 30}, 80%, 30%) 25%, 
      hsl(${baseHue + 60}, 90%, 40%) 50%, 
      hsl(${baseHue + 90}, 80%, 30%) 75%, 
      hsl(${baseHue + 120}, 70%, 20%) 100%)`;
    
    gradients.push(baseGradient);

    // Wave layers
    waves.forEach((wave, index) => {
      const waveOffset = Math.sin(time * wave.speed + wave.phase + scrollOffset * 0.01) * wave.amplitude;
      const waveHue = baseHue + waveOffset + index * 30;
      
      const waveGradient = `radial-gradient(ellipse at ${50 + waveOffset}% ${50 - waveOffset}%, 
        hsla(${waveHue}, 80%, 60%, ${wave.opacity}) 0%, 
        hsla(${waveHue + 60}, 70%, 50%, ${wave.opacity * 0.5}) 40%, 
        transparent 70%)`;
      
      gradients.push(waveGradient);
    });

    return gradients.join(', ');
  }, []);

  // Update gradient colors
  const updateColors = useCallback((hue: number) => {
    setState(prev => {
      const newState = { ...prev, hue };
      
      // Update wave colors
      const updatedWaves = prev.waves.map((wave, index) => ({
        ...wave,
        color: `hsl(${hue + index * 30}, 70%, ${50 + index * 10}%)`
      }));

      return { ...newState, waves: updatedWaves };
    });

    onColorShift?.(hue);
  }, [onColorShift]);

  // Animation loop
  const animate = useCallback(() => {
    const currentTime = (Date.now() - startTimeRef.current) * 0.001; // Convert to seconds
    
    setState(prev => {
      let newHue = prev.hue;
      
      // Auto color shift
      if (mergedConfig.autoColorShift) {
        newHue = (prev.hue + mergedConfig.colorShiftSpeed) % 360;
      }

      const newState = {
        ...prev,
        time: currentTime,
        hue: newHue
      };

      // Update container background
      if (containerRef.current) {
        const gradient = generateGradient(newHue, prev.waves, currentTime, prev.scrollOffset);
        containerRef.current.style.background = gradient;
      }

      return newState;
    });

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [mergedConfig.autoColorShift, mergedConfig.colorShiftSpeed, generateGradient]);

  // Shift colors manually
  const shiftColors = useCallback(() => {
    setState(prev => ({ ...prev, isShifting: true }));
    
    // Random color shift
    const newHue = Math.random() * 360;
    updateColors(newHue);
    
    setTimeout(() => {
      setState(prev => ({ ...prev, isShifting: false }));
    }, 1000);
  }, [updateColors]);

  // Update background hue
  const updateBackgroundHue = useCallback((hue: number) => {
    updateColors(hue);
  }, [updateColors]);

  // Handle custom color shift events
  useEffect(() => {
    const handleColorShiftEvent = () => {
      shiftColors();
    };

    document.addEventListener('shiftColors', handleColorShiftEvent);
    return () => document.removeEventListener('shiftColors', handleColorShiftEvent);
  }, [shiftColors]);

  // Initialize waves on mount
  useEffect(() => {
    initializeWaves();
  }, [initializeWaves]);

  // Start animation loop
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate]);

  // Add scroll listener
  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Expose methods for external control
  useEffect(() => {
    if (containerRef.current) {
      // Attach methods to the element for external access
      const element = containerRef.current as any;
      element.shiftColors = shiftColors;
      element.updateBackgroundHue = updateBackgroundHue;
    }
  }, [shiftColors, updateBackgroundHue]);

  return (
    <div 
      ref={combinedRef}
      className={`${styles.gradientBackground} ${className}`}
      style={{
        background: generateGradient(state.hue, state.waves, state.time, state.scrollOffset)
      }}
    >
      {mergedConfig.enableWaves && (
        <div className={styles.waveContainer}>
          {state.waves.map((wave, index) => (
            <div
              key={wave.id}
              className={`${styles.colorWave} ${styles[`wave${index + 1}`]}`}
              style={{
                '--wave-color': wave.color,
                '--wave-opacity': wave.opacity,
                '--wave-amplitude': `${wave.amplitude}px`,
                '--wave-frequency': wave.frequency,
                '--wave-phase': `${wave.phase}rad`,
                '--wave-speed': wave.speed,
                animationDelay: `${index * 0.5}s`
              } as React.CSSProperties}
            />
          ))}
        </div>
      )}
      
      {/* Gradient overlay for additional depth */}
      <div 
        className={styles.gradientOverlay}
        style={{
          background: `radial-gradient(ellipse at center, 
            transparent 0%, 
            hsla(${state.hue}, 30%, 10%, 0.3) 100%)`
        }}
      />
    </div>
  );
});

DynamicGradientBackground.displayName = 'DynamicGradientBackground';

export default DynamicGradientBackground;