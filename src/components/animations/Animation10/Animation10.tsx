'use client';

import React, { useRef, useCallback, useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation10Config, TextElement, Animation10State, ParticleExplosion } from './types';
import { useParticleSystem } from './hooks/useParticleSystem';
import DynamicGradientBackground from './DynamicGradientBackground';
import styles from './Animation10.module.css';

const defaultTexts = [
  "TRANSFORM",
  "DISSOLVE", 
  "PARTICLES",
  "PHYSICS",
  "REFORM",
  "CREATIVE",
  "DIGITAL",
  "INNOVATION"
];

const defaultConfig: Animation10Config = {
  // Particle System
  particleDensity: 300,
  dissolveSpeed: 1.5,
  reformSpeed: 1.2,
  particleLifetime: 8000,
  gravityStrength: 0.1,
  windForce: 0.05,
  colorVariation: 0.3,
  maxParticles: 5000,
  
  // Gradient Background
  scrollResponseSpeed: 0.3,
  colorShiftSpeed: 0.02,
  waveAmplitude: 0.5,
  autoColorShift: true,
  hueRotationSpeed: 1,
  gradientLayers: 3,
  enableWaves: true,
  waveCount: 3,
  
  // General
  enableReducedMotion: false,
  enableKeyboardControls: true,
  clickToRestart: true,
  autoPlay: true,
  cycleDuration: 8000,
  
  // Performance
  performance: {
    enableWebGL: false,
    fallbackToCanvas: true,
    enableHardwareAcceleration: true,
    maxFPS: 60,
    adaptiveQuality: true,
    enableOffscreen: false
  }
};

const Animation10: React.FC<AnimationComponentProps> = ({
  text,
  className = '',
  config = {},
  onAnimationComplete,
  isVisible = true,
  enableReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);
  
  // Parse text input
  const textContent = useMemo(() => {
    if (Array.isArray(text)) {
      return text.filter(t => t.trim().length > 0);
    } else if (typeof text === 'string' && text.trim()) {
      return [text.trim()];
    }
    return defaultTexts;
  }, [text]);

  const animation10Config: Animation10Config = { 
    ...defaultConfig, 
    ...config,
    enableReducedMotion: enableReducedMotion || defaultConfig.enableReducedMotion
  };

  // Component state
  const [state, setState] = useState<Animation10State>({
    particleSystem: {
      isAnimating: false,
      canvasWidth: 0,
      canvasHeight: 0,
      devicePixelRatio: 1,
      cycleActive: false,
      cycleTimeout: null,
      lastTime: 0,
      particleCount: 0,
      performance: { fps: 60, frameTime: 16.67, renderTime: 0 }
    },
    gradient: {
      hue: 180,
      saturation: 70,
      lightness: 50,
      waves: [],
      scrollOffset: 0,
      time: 0,
      isShifting: false
    },
    textElements: [],
    isPlaying: false,
    currentCycle: 0,
    controls: {
      canDissolve: true,
      canReform: true,
      canCycle: true,
      canShiftColors: true
    }
  });

  // Initialize particle system
  const particleSystem = useParticleSystem(animation10Config, canvasRef);

  // Find and setup text elements
  const setupTextElements = useCallback(() => {
    if (!containerRef.current) return;

    const dissolveElements = containerRef.current.querySelectorAll('.dissolve-text');
    const textElements: TextElement[] = Array.from(dissolveElements).map((element, index) => ({
      element: element as HTMLElement,
      text: element.textContent || element.innerText || '',
      dissolveDelay: parseInt((element as HTMLElement).dataset.dissolveDelay || '0') || index * 100,
      reformDelay: parseInt((element as HTMLElement).dataset.reformDelay || '0') || index * 150 + 2000,
      state: 'normal'
    }));

    setState(prev => ({ ...prev, textElements }));
  }, []);

  // Dissolve all text elements
  const dissolveAllText = useCallback(() => {
    if (!state.controls.canDissolve) return;

    state.textElements.forEach((textEl, index) => {
      setTimeout(() => {
        // Add CSS classes for visual feedback
        textEl.element.classList.add('dissolving');
        textEl.element.classList.add('particle-source');
        
        // Dissolve with particle system
        particleSystem.dissolveText(textEl.element);
        
        // Update element state
        textEl.state = 'dissolving';
        
        setTimeout(() => {
          textEl.element.classList.remove('dissolving');
          textEl.element.classList.add('dissolved');
          textEl.state = 'dissolved';
        }, 500);
        
        setTimeout(() => {
          textEl.element.classList.remove('particle-source');
        }, 1000);
      }, textEl.dissolveDelay);
    });

    // Temporarily disable dissolve button
    setState(prev => ({
      ...prev,
      controls: { ...prev.controls, canDissolve: false }
    }));

    setTimeout(() => {
      setState(prev => ({
        ...prev,
        controls: { ...prev.controls, canDissolve: true }
      }));
    }, 2000);

    onAnimationComplete?.();
  }, [state.textElements, state.controls.canDissolve, particleSystem, onAnimationComplete]);

  // Reform all text elements
  const reformAllText = useCallback(() => {
    if (!state.controls.canReform) return;

    state.textElements.forEach((textEl, index) => {
      setTimeout(() => {
        // Reform with particle system
        particleSystem.reformText(textEl.element);
        
        // Update CSS classes
        textEl.element.classList.remove('dissolved');
        textEl.element.classList.add('reforming');
        textEl.state = 'reforming';
        
        setTimeout(() => {
          textEl.element.classList.remove('reforming');
          textEl.element.classList.add('reformed');
          textEl.state = 'reformed';
          
          setTimeout(() => {
            textEl.element.classList.remove('reformed');
            textEl.state = 'normal';
          }, 1000);
        }, animation10Config.reformSpeed! * 1000);
      }, textEl.reformDelay);
    });

    // Temporarily disable reform button
    setState(prev => ({
      ...prev,
      controls: { ...prev.controls, canReform: false }
    }));

    setTimeout(() => {
      setState(prev => ({
        ...prev,
        controls: { ...prev.controls, canReform: true }
      }));
    }, 3000);
  }, [state.textElements, state.controls.canReform, particleSystem, animation10Config.reformSpeed]);

  // Toggle continuous cycle
  const toggleContinuousCycle = useCallback(() => {
    if (state.particleSystem.cycleActive) {
      // Stop cycle
      setState(prev => ({
        ...prev,
        particleSystem: { ...prev.particleSystem, cycleActive: false }
      }));
      
      if (state.particleSystem.cycleTimeout) {
        clearTimeout(state.particleSystem.cycleTimeout);
        setState(prev => ({
          ...prev,
          particleSystem: { ...prev.particleSystem, cycleTimeout: null }
        }));
      }
    } else {
      // Start cycle
      setState(prev => ({
        ...prev,
        particleSystem: { ...prev.particleSystem, cycleActive: true }
      }));
      
      const cycle = () => {
        dissolveAllText();
        
        const timeout = setTimeout(() => {
          reformAllText();
          const nextTimeout = setTimeout(cycle, animation10Config.cycleDuration!);
          setState(prev => ({
            ...prev,
            particleSystem: { ...prev.particleSystem, cycleTimeout: nextTimeout }
          }));
        }, 4000);
        
        setState(prev => ({
          ...prev,
          particleSystem: { ...prev.particleSystem, cycleTimeout: timeout }
        }));
      };
      
      cycle();
    }
  }, [state.particleSystem.cycleActive, state.particleSystem.cycleTimeout, dissolveAllText, reformAllText, animation10Config.cycleDuration]);

  // Shift colors
  const shiftColors = useCallback(() => {
    if (!state.controls.canShiftColors) return;

    // Trigger gradient color shift
    const event = new CustomEvent('shiftColors');
    document.dispatchEvent(event);

    // Generate new colors for particles (handled by particle system)
    
    setState(prev => ({
      ...prev,
      controls: { ...prev.controls, canShiftColors: false }
    }));

    setTimeout(() => {
      setState(prev => ({
        ...prev,
        controls: { ...prev.controls, canShiftColors: true }
      }));
    }, 1000);
  }, [state.controls.canShiftColors]);

  // Update background hue
  const updateBackgroundHue = useCallback((hue: number) => {
    // This will be handled by the gradient background component
    if (gradientRef.current) {
      const element = gradientRef.current as any;
      if (element.updateBackgroundHue) {
        element.updateBackgroundHue(hue);
      }
    }
  }, []);

  // Create particle explosion
  const createParticleExplosion = useCallback((explosion: ParticleExplosion) => {
    particleSystem.createParticleExplosion(explosion);
  }, [particleSystem]);

  // Handle click events
  const handleContainerClick = useCallback((event: React.MouseEvent) => {
    if (animation10Config.clickToRestart && !enableReducedMotion) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      // Create explosion at click position
      createParticleExplosion({
        x,
        y,
        particleCount: 30,
        force: 150
      });
    }
  }, [animation10Config.clickToRestart, enableReducedMotion, createParticleExplosion]);

  // Handle keyboard controls
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (!animation10Config.enableKeyboardControls || enableReducedMotion) return;

    switch (event.key) {
      case 'd':
      case 'D':
        event.preventDefault();
        dissolveAllText();
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        reformAllText();
        break;
      case 'c':
      case 'C':
        event.preventDefault();
        toggleContinuousCycle();
        break;
      case 's':
      case 'S':
        event.preventDefault();
        shiftColors();
        break;
      case 'Escape':
        event.preventDefault();
        particleSystem.clearParticles();
        break;
    }
  }, [animation10Config.enableKeyboardControls, enableReducedMotion, dissolveAllText, reformAllText, toggleContinuousCycle, shiftColors, particleSystem]);

  // Setup text elements on mount
  useEffect(() => {
    setupTextElements();
  }, [setupTextElements, textContent]);

  // Auto-play on mount
  useEffect(() => {
    if (animation10Config.autoPlay && isVisible && !enableReducedMotion) {
      setTimeout(() => {
        dissolveAllText();
      }, 1000);
    }
  }, [animation10Config.autoPlay, isVisible, enableReducedMotion, dissolveAllText]);

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  const contentVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, delay: 0.2 }
    }
  };

  // Reduced motion fallback
  if (enableReducedMotion) {
    return (
      <div className={`${styles.container} ${className}`} ref={containerRef}>
        <DynamicGradientBackground config={animation10Config} />
        <div className={styles.content}>
          {textContent.map((textItem, index) => (
            <div key={index} className={styles.staticText}>
              {textItem}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={`${styles.container} ${className}`}
      ref={containerRef}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      onClick={handleContainerClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="application"
      aria-label="Particle Dissolve Animation with Dynamic Gradient Background"
    >
      {/* Dynamic Gradient Background */}
      <DynamicGradientBackground 
        ref={gradientRef}
        config={animation10Config}
        onColorShift={(hue) => setState(prev => ({ 
          ...prev, 
          gradient: { ...prev.gradient, hue } 
        }))}
      />

      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className={styles.particleCanvas}
        aria-hidden="true"
      />

      {/* Content Container */}
      <motion.div 
        className={styles.content}
        variants={contentVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Hero Section */}
        <section className={styles.heroSection}>
          <h1 className="dissolve-text" data-dissolve-delay="0" data-reform-delay="2000">
            {textContent[0] || "TRANSFORM"}
          </h1>
          <p className="dissolve-text" data-dissolve-delay="500" data-reform-delay="2500">
            Into infinite possibilities
          </p>
        </section>

        {/* Interactive Content */}
        <section className={styles.contentSection}>
          <div className="dissolve-text text-block" data-dissolve-delay="0" data-reform-delay="3000">
            <h2>Break apart</h2>
            <p>Watch as letters become particles</p>
          </div>
          
          <div className="dissolve-text text-block" data-dissolve-delay="300" data-reform-delay="3300">
            <h2>Flow freely</h2>
            <p>Dance across the screen</p>
          </div>
          
          <div className="dissolve-text text-block" data-dissolve-delay="600" data-reform-delay="3600">
            <h2>Reform anew</h2>
            <p>Rebuild in different places</p>
          </div>
        </section>

        {/* Dynamic Text Examples */}
        <section className={styles.examplesSection}>
          {textContent.slice(1, 4).map((textItem, index) => (
            <div 
              key={index}
              className="dissolve-text example-text" 
              data-dissolve-delay={index * 400} 
              data-reform-delay={4000 + index * 400}
            >
              {textItem}
            </div>
          ))}
        </section>

        {/* Control Panel */}
        <motion.section 
          className={styles.controlsSection}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <h3 className="dissolve-text" data-dissolve-delay="0" data-reform-delay="5000">
            Interaction Controls
          </h3>
          
          <div className={styles.controlGrid}>
            <button 
              className={styles.controlButton}
              onClick={dissolveAllText}
              disabled={!state.controls.canDissolve}
              aria-label="Dissolve all text into particles"
            >
              Dissolve All
            </button>
            
            <button 
              className={styles.controlButton}
              onClick={reformAllText}
              disabled={!state.controls.canReform}
              aria-label="Reform all particles back to text"
            >
              Reform All
            </button>
            
            <button 
              className={styles.controlButton}
              onClick={toggleContinuousCycle}
              aria-label={state.particleSystem.cycleActive ? "Stop continuous cycle" : "Start continuous cycle"}
            >
              {state.particleSystem.cycleActive ? 'Stop Cycle' : 'Continuous Cycle'}
            </button>
            
            <button 
              className={styles.controlButton}
              onClick={shiftColors}
              disabled={!state.controls.canShiftColors}
              aria-label="Shift gradient colors"
            >
              Shift Colors
            </button>
          </div>

          {/* Sliders */}
          <div className={styles.sliderContainer}>
            <label htmlFor="hue-slider">Background Hue:</label>
            <input
              type="range"
              id="hue-slider"
              min="0"
              max="360"
              value={state.gradient.hue}
              onChange={(e) => updateBackgroundHue(parseInt(e.target.value))}
              className={styles.slider}
            />
            
            <label htmlFor="particle-count">Particle Density:</label>
            <input
              type="range"
              id="particle-count"
              min="100"
              max="1000"
              value={animation10Config.particleDensity}
              onChange={(e) => particleSystem.updateConfig({ particleDensity: parseInt(e.target.value) })}
              className={styles.slider}
            />
          </div>
        </motion.section>

        {/* Performance Monitor */}
        <div className={styles.performanceMonitor}>
          <span>FPS: {state.particleSystem.performance.fps}</span>
          <span>Particles: {particleSystem.particleCount}</span>
          <span>Render: {state.particleSystem.performance.renderTime.toFixed(1)}ms</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Animation10;