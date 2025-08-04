'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { NeonGlowConfig, NeonTextState } from '../types';

const defaultConfig: NeonGlowConfig = {
  glowColors: ['#00ffff', '#ff006f', '#ffff00', '#00ff00', '#ff4500'],
  pulseSpeed: 2000,
  flickerChance: 0.05,
  intensityRange: [0.8, 1.4],
  colorChangeInterval: 8000,
  glowSpread: [5, 10, 20, 40, 80],
  autoStart: true,
  clickToRestart: true
};

interface UseAnimation05Props {
  config?: NeonGlowConfig;
  isVisible?: boolean;
  enableReducedMotion?: boolean;
  onAnimationComplete?: () => void;
}

export const useAnimation05 = ({
  config = {},
  isVisible = true,
  enableReducedMotion = false,
  onAnimationComplete
}: UseAnimation05Props) => {
  const neonConfig = { ...defaultConfig, ...config };
  
  const [neonState, setNeonState] = useState<NeonTextState>({
    currentColorIndex: 0,
    isAnimating: false,
    pulseDirection: 1,
    flickerTimeout: null,
    glowIntensity: 1
  });

  const pulseIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const colorIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const flickerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Color utility functions
  const hexToHsl = useCallback((hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h: number, s: number, l = (max + min) / 2;
    
    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }
    
    return { h: h * 360, s: s * 100, l: l * 100 };
  }, []);

  const hslToHex = useCallback((h: number, s: number, l: number) => {
    h /= 360;
    s /= 100;
    l /= 100;
    
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    
    const r = Math.round(hue2rgb(p, q, h + 1/3) * 255);
    const g = Math.round(hue2rgb(p, q, h) * 255);
    const b = Math.round(hue2rgb(p, q, h - 1/3) * 255);
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }, []);

  // Update CSS custom properties
  const updateGlowColors = useCallback(() => {
    const currentColor = neonConfig.glowColors[neonState.currentColorIndex];
    
    // Update CSS custom properties for smooth color transitions
    document.documentElement.style.setProperty('--neon-primary', currentColor);
    
    // Create complementary color for secondary glow
    const hsl = hexToHsl(currentColor);
    const complementaryHue = (hsl.h + 180) % 360;
    const complementaryColor = hslToHex(complementaryHue, hsl.s, hsl.l);
    
    document.documentElement.style.setProperty('--neon-secondary', complementaryColor);
  }, [neonConfig.glowColors, neonState.currentColorIndex, hexToHsl, hslToHex]);

  // Update pulse animation properties
  const updatePulseProperties = useCallback(() => {
    document.documentElement.style.setProperty('--pulse-speed', `${neonConfig.pulseSpeed}ms`);
    document.documentElement.style.setProperty('--flicker-speed', '100ms');
    document.documentElement.style.setProperty('--text-color', '#ffffff');
    
    // Set current accent color
    const accentColorIndex = (neonState.currentColorIndex + 2) % neonConfig.glowColors.length;
    const accentColor = neonConfig.glowColors[accentColorIndex];
    document.documentElement.style.setProperty('--neon-accent', accentColor);
  }, [neonConfig.pulseSpeed, neonConfig.glowColors, neonState.currentColorIndex]);

  // Pulse animation cycle
  const cyclePulse = useCallback(() => {
    if (!neonState.isAnimating) return;
    
    const time = Date.now() / neonConfig.pulseSpeed;
    const intensity = 
      neonConfig.intensityRange[0] + 
      (Math.sin(time * Math.PI * 2) + 1) / 2 * 
      (neonConfig.intensityRange[1] - neonConfig.intensityRange[0]);
    
    setNeonState(prev => ({ ...prev, glowIntensity: intensity }));
    
    animationFrameRef.current = requestAnimationFrame(cyclePulse);
  }, [neonState.isAnimating, neonConfig.pulseSpeed, neonConfig.intensityRange]);

  // Color cycling
  const startColorCycling = useCallback(() => {
    if (colorIntervalRef.current) {
      clearInterval(colorIntervalRef.current);
    }

    colorIntervalRef.current = setInterval(() => {
      if (!neonState.isAnimating) return;
      
      setNeonState(prev => ({
        ...prev,
        currentColorIndex: (prev.currentColorIndex + 1) % neonConfig.glowColors.length
      }));
    }, neonConfig.colorChangeInterval);
  }, [neonState.isAnimating, neonConfig.glowColors.length, neonConfig.colorChangeInterval]);

  // Random flicker effect
  const startRandomFlicker = useCallback(() => {
    if (!neonState.isAnimating) return;
    
    const scheduleNextFlicker = () => {
      const delay = Math.random() * 3000 + 1000; // 1-4 seconds
      
      flickerTimeoutRef.current = setTimeout(() => {
        if (Math.random() < neonConfig.flickerChance) {
          // Trigger flicker effect (handled by parent component)
          onAnimationComplete?.();
        }
        scheduleNextFlicker();
      }, delay);
    };
    
    scheduleNextFlicker();
  }, [neonState.isAnimating, neonConfig.flickerChance, onAnimationComplete]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (neonState.isAnimating || enableReducedMotion) return;
    
    setNeonState(prev => ({ ...prev, isAnimating: true }));
    
    // Start main animation cycles
    cyclePulse();
    startColorCycling();
    startRandomFlicker();
  }, [neonState.isAnimating, enableReducedMotion, cyclePulse, startColorCycling, startRandomFlicker]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    setNeonState(prev => ({ ...prev, isAnimating: false }));
    
    // Clear all intervals and timeouts
    if (pulseIntervalRef.current) {
      clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
    
    if (colorIntervalRef.current) {
      clearInterval(colorIntervalRef.current);
      colorIntervalRef.current = null;
    }
    
    if (flickerTimeoutRef.current) {
      clearTimeout(flickerTimeoutRef.current);
      flickerTimeoutRef.current = null;
    }
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  // Reset animation
  const resetAnimation = useCallback(() => {
    stopAnimation();
    setNeonState(prev => ({ 
      ...prev, 
      currentColorIndex: 0,
      glowIntensity: 1 
    }));
    
    setTimeout(() => {
      if (isVisible && !enableReducedMotion) {
        startAnimation();
      }
    }, 200);
  }, [stopAnimation, startAnimation, isVisible, enableReducedMotion]);

  // Change colors manually
  const changeColors = useCallback(() => {
    setNeonState(prev => ({
      ...prev,
      currentColorIndex: (prev.currentColorIndex + 1) % neonConfig.glowColors.length
    }));
  }, [neonConfig.glowColors.length]);

  // Trigger flicker manually
  const triggerFlicker = useCallback(() => {
    // This will be handled by the parent component
    return true;
  }, []);

  // Auto-start animation when visible
  useEffect(() => {
    if (isVisible && neonConfig.autoStart && !enableReducedMotion) {
      const timer = setTimeout(() => {
        startAnimation();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, neonConfig.autoStart, enableReducedMotion, startAnimation]);

  // Update CSS properties when colors change
  useEffect(() => {
    updateGlowColors();
  }, [updateGlowColors]);

  // Update pulse properties when config changes
  useEffect(() => {
    updatePulseProperties();
  }, [updatePulseProperties]);

  // Handle visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else if (isVisible && !enableReducedMotion && neonConfig.autoStart) {
        startAnimation();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [stopAnimation, startAnimation, isVisible, enableReducedMotion, neonConfig.autoStart]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, [stopAnimation]);

  return {
    neonState,
    startAnimation,
    stopAnimation,
    resetAnimation,
    changeColors,
    triggerFlicker,
    currentColor: neonConfig.glowColors[neonState.currentColorIndex],
    isAnimating: neonState.isAnimating
  };
};