'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { MountainBackgroundConfig, MountainLayer, FogLayer, TimeOfDay, WeatherEffect } from './types';
import styles from './MountainBackground.module.css';

interface MountainBackgroundProps {
  config?: MountainBackgroundConfig;
  scrollY?: number;
  parallaxOffset?: { x: number; y: number };
  className?: string;
}

const defaultConfig: Required<MountainBackgroundConfig> = {
  parallaxIntensity: 0.3,
  fogOpacity: 1.0,
  mountainLayers: 3,
  fogLayers: 2,
  colorShiftEnabled: true,
  weatherEffects: ['rain', 'snow', 'mist'],
  timeOfDayModes: ['dawn', 'day', 'sunset', 'night'],
  interactiveMountains: false
};

const mountainLayers: MountainLayer[] = [
  {
    id: 'mountain-back',
    paths: 'M0,600 L200,400 L400,450 L600,300 L800,380 L1000,250 L1200,350 L1200,800 L0,800 Z',
    fill: '#2c3e50',
    className: 'mountain-back',
    animationDelay: '0s'
  },
  {
    id: 'mountain-mid',
    paths: 'M0,650 L150,500 L350,520 L550,400 L750,480 L950,350 L1200,420 L1200,800 L0,800 Z',
    fill: '#34495e',
    className: 'mountain-mid',
    animationDelay: '-5s'
  },
  {
    id: 'mountain-front',
    paths: 'M0,700 L100,600 L300,620 L500,520 L700,580 L900,480 L1200,520 L1200,800 L0,800 Z',
    fill: '#455a64',
    className: 'mountain-front',
    animationDelay: '-10s'
  }
];

const fogLayers: FogLayer[] = [
  {
    id: 'fog-1',
    ellipses: [
      { cx: 300, cy: 550, rx: 200, ry: 50, opacity: 0.15 },
      { cx: 700, cy: 480, rx: 250, ry: 60, opacity: 0.12 }
    ],
    className: 'fog-1',
    animationDelay: '0s'
  },
  {
    id: 'fog-2',
    ellipses: [
      { cx: 500, cy: 600, rx: 180, ry: 40, opacity: 0.12 },
      { cx: 900, cy: 520, rx: 220, ry: 55, opacity: 0.09 }
    ],
    className: 'fog-2',
    animationDelay: '-15s'
  }
];

const timeOfDayConfigs: Record<TimeOfDay['name'], TimeOfDay> = {
  dawn: {
    name: 'dawn',
    background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)',
    mountainColors: ['#8e44ad', '#9b59b6', '#a569bd'],
    fogOpacity: 0.8
  },
  day: {
    name: 'day',
    background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #87ceeb 100%)',
    mountainColors: ['#2c3e50', '#34495e', '#455a64'],
    fogOpacity: 1.0
  },
  sunset: {
    name: 'sunset',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #ff9ff3 100%)',
    mountainColors: ['#e74c3c', '#f39c12', '#8e44ad'],
    fogOpacity: 0.9
  },
  night: {
    name: 'night',
    background: 'linear-gradient(135deg, #0f1419 0%, #1a2332 50%, #2d3748 100%)',
    mountainColors: ['#1a202c', '#2d3748', '#4a5568'],
    fogOpacity: 0.6
  }
};

const MountainBackground: React.FC<MountainBackgroundProps> = ({
  config = {},
  scrollY = 0,
  parallaxOffset = { x: 0, y: 0 },
  className = ''
}) => {
  const finalConfig = { ...defaultConfig, ...config };
  const [currentTimeOfDay, setCurrentTimeOfDay] = useState<TimeOfDay['name']>('day');
  const [weatherEffect, setWeatherEffect] = useState<WeatherEffect['type'] | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Motion values for smooth animations
  const motionScrollY = useMotionValue(scrollY);
  const parallaxX = useTransform(motionScrollY, latest => latest * finalConfig.parallaxIntensity * 0.5);
  const parallaxY = useTransform(motionScrollY, latest => latest * finalConfig.parallaxIntensity);
  
  // Update motion values when props change
  useEffect(() => {
    motionScrollY.set(scrollY);
  }, [scrollY, motionScrollY]);

  // Handle mountain interaction
  const handleMountainClick = useCallback((layerIndex: number, event: React.MouseEvent) => {
    if (!finalConfig.interactiveMountains) return;
    
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Create ripple effect at click position
    createMountainRipple(x, y);
  }, [finalConfig.interactiveMountains]);

  // Create ripple effect on mountain
  const createMountainRipple = useCallback((x: number, y: number) => {
    if (!svgRef.current) return;
    
    const ripple = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ripple.setAttribute('cx', x.toString());
    ripple.setAttribute('cy', y.toString());
    ripple.setAttribute('r', '0');
    ripple.setAttribute('fill', 'none');
    ripple.setAttribute('stroke', 'rgba(255, 255, 255, 0.6)');
    ripple.setAttribute('stroke-width', '2');
    ripple.style.pointerEvents = 'none';
    
    svgRef.current.appendChild(ripple);
    
    // Animate ripple
    const startTime = performance.now();
    const duration = 1500;
    
    const animateRipple = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const radius = progress * 150;
      const opacity = 1 - progress;
      
      ripple.setAttribute('r', radius.toString());
      ripple.setAttribute('stroke', `rgba(255, 255, 255, ${opacity * 0.6})`);
      
      if (progress < 1) {
        requestAnimationFrame(animateRipple);
      } else {
        ripple.remove();
      }
    };
    
    requestAnimationFrame(animateRipple);
  }, []);

  // Set time of day
  const setTimeOfDay = useCallback((timeOfDay: TimeOfDay['name']) => {
    setCurrentTimeOfDay(timeOfDay);
  }, []);

  // Add weather effect
  const addWeatherEffect = useCallback((type: WeatherEffect['type']) => {
    setWeatherEffect(type);
  }, []);

  // Remove weather effects
  const removeWeatherEffects = useCallback(() => {
    setWeatherEffect(null);
  }, []);

  // Handle visibility change for performance
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Current time of day configuration
  const currentTimeConfig = timeOfDayConfigs[currentTimeOfDay];

  return (
    <motion.div
      ref={containerRef}
      className={`${styles.backgroundContainer} ${className}`}
      style={{
        background: currentTimeConfig.background
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0.3 }}
      transition={{ duration: 0.5 }}
    >
      <motion.svg
        ref={svgRef}
        className={styles.mountainSvg}
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMax slice"
        style={{
          x: parallaxX,
          y: parallaxY
        }}
      >
        {/* Mountain layers */}
        {mountainLayers.map((layer, index) => (
          <motion.g
            key={layer.id}
            className={`${styles.mountainLayer} ${styles[layer.className]}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              delay: index * 0.2,
              duration: 0.8,
              ease: "easeOut"
            }}
            style={{
              transformOrigin: 'center bottom'
            }}
          >
            <motion.path
              d={layer.paths}
              fill={currentTimeConfig.mountainColors[index] || layer.fill}
              style={{
                filter: finalConfig.colorShiftEnabled 
                  ? `drop-shadow(0 ${5 - index * 2}px ${15 - index * 5}px rgba(0, 0, 0, ${0.3 + index * 0.1}))`
                  : undefined,
                cursor: finalConfig.interactiveMountains ? 'pointer' : 'default'
              }}
              onClick={(e) => handleMountainClick(index, e)}
              whileHover={finalConfig.interactiveMountains ? {
                filter: 'brightness(1.2) saturate(1.3)',
                transition: { duration: 0.3 }
              } : undefined}
            />
          </motion.g>
        ))}
        
        {/* Fog layers */}
        {fogLayers.map((layer, index) => (
          <motion.g
            key={layer.id}
            className={`${styles.fogLayer} ${styles[layer.className]}`}
            initial={{ opacity: 0, x: -100 }}
            animate={{ 
              opacity: currentTimeConfig.fogOpacity * (index === 0 ? 0.6 : 0.4),
              x: 0 
            }}
            transition={{ 
              delay: (index + 2) * 0.3,
              duration: 1.2,
              ease: "easeOut"
            }}
          >
            {layer.ellipses.map((ellipse, ellipseIndex) => (
              <motion.ellipse
                key={`${layer.id}-ellipse-${ellipseIndex}`}
                cx={ellipse.cx}
                cy={ellipse.cy}
                rx={ellipse.rx}
                ry={ellipse.ry}
                fill={`rgba(255, 255, 255, ${ellipse.opacity})`}
                style={{
                  filter: 'blur(3px)',
                }}
                animate={{
                  x: [0, 10, 0],
                  y: [0, -5, 0],
                }}
                transition={{
                  duration: 25 + index * 5,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            ))}
          </motion.g>
        ))}
        
        {/* Weather effects */}
        {weatherEffect && (
          <motion.g className={styles.weatherEffect}>
            {weatherEffect === 'rain' && (
              <>
                {Array.from({ length: 50 }, (_, i) => (
                  <motion.line
                    key={`rain-${i}`}
                    x1={Math.random() * 1200}
                    y1={Math.random() * 800}
                    x2={Math.random() * 1200}
                    y2={Math.random() * 800 + 20}
                    stroke="rgba(135, 206, 235, 0.6)"
                    strokeWidth="1"
                    animate={{
                      y1: [0, 820],
                      y2: [20, 840]
                    }}
                    transition={{
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      ease: "linear",
                      delay: Math.random() * 2
                    }}
                  />
                ))}
              </>
            )}
            
            {weatherEffect === 'snow' && (
              <>
                {Array.from({ length: 30 }, (_, i) => (
                  <motion.circle
                    key={`snow-${i}`}
                    cx={Math.random() * 1200}
                    cy={Math.random() * 800}
                    r={2 + Math.random() * 3}
                    fill="rgba(255, 255, 255, 0.8)"
                    animate={{
                      y: [0, 820],
                      x: [0, 50, 0]
                    }}
                    transition={{
                      duration: 5 + Math.random() * 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: Math.random() * 5
                    }}
                  />
                ))}
              </>
            )}
          </motion.g>
        )}
      </motion.svg>
      
      {/* Atmospheric gradient overlay */}
      <div className={styles.atmosphericOverlay} />
    </motion.div>
  );
};

export default MountainBackground;