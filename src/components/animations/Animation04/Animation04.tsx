'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation04Config, TextPathData, WaveLayer, FontMetrics } from './types';
import { useAnimation04 } from './hooks/useAnimation04';
import WaveCanvasBackground from './WaveCanvasBackground';
import { convertTextToPath } from './textToPath';
import styles from './Animation04.module.css';

const defaultWaveLayers: WaveLayer[] = [
  {
    id: 'background-wave',
    amplitude: 30,
    frequency: 1.5,
    speed: 0.8,
    color: 'rgba(59, 130, 246, 0.1)',
    opacity: 1,
    zIndex: 1,
    blendMode: 'multiply',
    phaseOffset: 0
  },
  {
    id: 'midground-wave',
    amplitude: 25,
    frequency: 2,
    speed: 1.2,
    color: 'rgba(59, 130, 246, 0.15)',
    opacity: 1,
    zIndex: 2,
    blendMode: 'multiply',
    phaseOffset: Math.PI / 4
  },
  {
    id: 'foreground-wave',
    amplitude: 20,
    frequency: 2.5,
    speed: 1.5,
    color: 'rgba(59, 130, 246, 0.2)',
    opacity: 1,
    zIndex: 3,
    blendMode: 'multiply',
    phaseOffset: Math.PI / 2
  }
];

const defaultConfig: Animation04Config = {
  strokeDrawDuration: 1500,
  strokeWidth: 3,
  strokeColor: '#1e40af',
  drawDelay: 300,
  pathSegmentDelay: 200,
  
  waveAmplitude: 25,
  waveFrequency: 2,
  waveSpeed: 1,
  wavePhaseOffset: 0,
  
  waveLayers: defaultWaveLayers,
  
  autoStart: true,
  clickToRestart: true,
  loopAnimation: false,
  
  glowEffect: true,
  particleTrail: false,
  handDrawnVariation: 0.5,
  
  canvasOptimizations: true,
  frameRate: 60
};

const defaultFontMetrics: FontMetrics = {
  fontSize: 80,
  fontFamily: 'Arial, sans-serif',
  fontWeight: 'bold',
  letterSpacing: 4,
  lineHeight: 1.2
};

const Animation04: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 400 });
  const [textPaths, setTextPaths] = useState<TextPathData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const animation04Config = { ...defaultConfig, ...config };
  const textString = Array.isArray(text) ? text.join(' ') : text;

  // Convert text to path data
  useEffect(() => {
    if (textString && containerSize.width > 0) {
      const paths = convertTextToPath(textString, defaultFontMetrics, containerSize.width, containerSize.height);
      setTextPaths(paths);
      setIsLoading(false);
    }
  }, [textString, containerSize]);

  // Use the animation hook
  const {
    animationState,
    startAnimation,
    resetAnimation
  } = useAnimation04({
    textPaths,
    config: animation04Config,
    isVisible,
    enableReducedMotion,
    onAnimationComplete
  });

  // Handle container resize
  const updateContainerSize = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setContainerSize({
        width: Math.max(rect.width, 400),
        height: Math.max(rect.height, 200)
      });
    }
  }, []);

  // Setup resize observer
  useEffect(() => {
    updateContainerSize();
    
    const resizeObserver = new ResizeObserver(updateContainerSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [updateContainerSize]);

  // Handle click to restart
  const handleClick = useCallback(() => {
    if (animation04Config.clickToRestart && !animationState.isAnimating) {
      startAnimation();
    }
  }, [animation04Config.clickToRestart, animationState.isAnimating, startAnimation]);

  // Handle keyboard controls
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (enableReducedMotion) return;

    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        handleClick();
        break;
      case 'Escape':
        e.preventDefault();
        resetAnimation();
        break;
    }
  }, [enableReducedMotion, handleClick, resetAnimation]);

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <div className={styles.reducedMotionFallback}>
          <div className={styles.staticText}>
            {textString}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`${styles.container} ${className}`} 
      ref={containerRef}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="application"
      aria-label="Stroke Drawing Animation with Waves"
    >
      {/* Wave Background */}
      <WaveCanvasBackground
        width={containerSize.width}
        height={containerSize.height}
        layers={animation04Config.waveLayers}
        phase={animationState.wavePhase}
        isPaused={enableReducedMotion}
        className={styles.waveBackground}
      />
      
      {/* SVG Stroke Animation */}
      <div className={styles.svgContainer}>
        <svg
          ref={svgRef}
          width={containerSize.width}
          height={containerSize.height}
          viewBox={`0 0 ${containerSize.width} ${containerSize.height}`}
          className={styles.strokeSvg}
          aria-hidden="true"
        >
          <defs>
            {/* Glow filter */}
            {animation04Config.glowEffect && (
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge> 
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            )}
            
            {/* Stroke markers for hand-drawn effect */}
            <marker id="startMarker" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
              <circle cx="4" cy="4" r="2" fill={animation04Config.strokeColor} opacity="0.6"/>
            </marker>
            <marker id="endMarker" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
              <circle cx="4" cy="4" r="2" fill={animation04Config.strokeColor} opacity="0.8"/>
            </marker>
          </defs>
          
          {/* Render text paths */}
          {textPaths.map((textPath, textIndex) => (
            <g key={`text-${textIndex}`} className={styles.textGroup}>
              {textPath.pathSegments.map((segment, segmentIndex) => (
                <path
                  key={segment.id}
                  d={segment.pathData}
                  data-stroke-segment={segment.id}
                  className={`${styles.strokePath} ${
                    animationState.currentPhase === 'drawing' ? styles.animating : ''
                  }`}
                  style={{
                    stroke: animation04Config.strokeColor,
                    strokeWidth: animation04Config.strokeWidth,
                    fill: 'none',
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                    opacity: 0,
                    filter: animation04Config.glowEffect ? 'url(#glow)' : 'none',
                    markerStart: 'url(#startMarker)',
                    markerEnd: 'url(#endMarker)'
                  }}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
      
      {/* Animation Controls */}
      <div className={styles.controls}>
        <button 
          className={`${styles.controlButton} ${
            animationState.isAnimating ? styles.disabled : ''
          }`}
          onClick={handleClick}
          disabled={animationState.isAnimating}
          aria-label="Start stroke drawing animation"
        >
          {animationState.isAnimating ? 'Drawing...' : 'Start Drawing'}
        </button>
        
        <button 
          className={styles.controlButton}
          onClick={resetAnimation}
          aria-label="Reset animation"
        >
          Reset
        </button>
      </div>
      
      {/* Progress indicator */}
      {animationState.isAnimating && (
        <div className={styles.progressContainer}>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{
                width: `${(animationState.completedSegments / animationState.totalSegments) * 100}%`
              }}
            />
          </div>
          <span className={styles.progressText}>
            {Math.round((animationState.completedSegments / animationState.totalSegments) * 100)}%
          </span>
        </div>
      )}
      
      {/* Loading state */}
      {isLoading && (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner} />
          <span>Preparing animation...</span>
        </div>
      )}
    </div>
  );
};

export default Animation04;