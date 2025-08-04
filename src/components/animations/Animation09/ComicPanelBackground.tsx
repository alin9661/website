'use client';

import React, { forwardRef, useEffect, useRef, useState, useCallback, useImperativeHandle } from 'react';
import {
  ComicPanelBackgroundProps,
  ComicPanelState,
  ComicPanelData,
  UseComicPanels,
  defaultComicPanelConfig,
  defaultPanels
} from './types';
import styles from './ComicPanelBackground.module.css';

export interface ComicPanelBackgroundRef extends UseComicPanels {}

const ComicPanelBackground = forwardRef<ComicPanelBackgroundRef, ComicPanelBackgroundProps>(({
  config = {},
  className = '',
  panels = defaultPanels,
  onPanelChange,
  onNavigateToPanel,
  'data-testid': testId = 'comic-panel-background'
}, ref) => {
  const mergedConfig = { ...defaultComicPanelConfig, ...config };
  
  const [state, setState] = useState<ComicPanelState>({
    currentPanel: 1,
    totalPanels: panels.length,
    isAnimating: false,
    animationFrame: null,
    autoProgressTimer: null,
    scrollY: 0,
    lastScrollTime: 0,
    panels: panels.map((panel, index) => ({ 
      ...panel, 
      isActive: index === 0 
    })),
    stripOffset: 0
  });

  const elementsRef = useRef<{
    backgroundContainer: HTMLElement | null;
    comicStrip: HTMLElement | null;
    comicPanels: HTMLElement[];
    speechBubbles: HTMLElement[];
    characters: HTMLElement[];
    panelEffects: HTMLElement[];
  }>({
    backgroundContainer: null,
    comicStrip: null,
    comicPanels: [],
    speechBubbles: [],
    characters: [],
    panelEffects: []
  });

  const boundMethodsRef = useRef<{
    handleScroll: () => void;
    handleResize: () => void;
    handleVisibilityChange: () => void;
    handlePanelNavigation: (event: CustomEvent) => void;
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

  // Find DOM elements
  const findElements = useCallback(() => {
    if (typeof window === 'undefined') return false;

    const backgroundContainer = document.querySelector(`.${styles.backgroundContainer}`) as HTMLElement;
    const comicStrip = document.querySelector(`.${styles.comicStrip}`) as HTMLElement;
    const comicPanels = Array.from(document.querySelectorAll(`.${styles.comicPanel}`)) as HTMLElement[];
    const speechBubbles = Array.from(document.querySelectorAll(`.${styles.speechBubble}`)) as HTMLElement[];
    const characters = Array.from(document.querySelectorAll(`.${styles.character}`)) as HTMLElement[];
    const panelEffects = Array.from(document.querySelectorAll(`.${styles.panelEffects}`)) as HTMLElement[];

    elementsRef.current = {
      backgroundContainer,
      comicStrip,
      comicPanels,
      speechBubbles,
      characters,
      panelEffects
    };

    return !!(backgroundContainer && comicStrip);
  }, []);

  // Handle scroll for panel progression
  const handleScroll = useCallback(() => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const lastScrollTime = performance.now();

    setState(prev => ({ ...prev, scrollY, lastScrollTime }));

    // Calculate which panel should be active based on scroll
    const scrollProgress = scrollY / (document.documentElement.scrollHeight - window.innerHeight || 1);
    const targetPanel = Math.ceil(scrollProgress * state.totalPanels) || 1;

    // Update panel if changed
    if (targetPanel !== state.currentPanel && targetPanel <= state.totalPanels) {
      navigateToPanel(targetPanel);
    }

    // Apply scroll-based parallax to individual elements
    updateScrollParallax();
  }, [state.currentPanel, state.totalPanels]);

  // Handle window resize
  const handleResize = useCallback(() => {
    updatePanelDisplay(state.currentPanel);
  }, [state.currentPanel]);

  // Handle visibility change for performance
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      pauseAnimation();
      stopAutoProgress();
    } else {
      startAnimation();
      if (mergedConfig.autoProgress) {
        startAutoProgress();
      }
    }
  }, [mergedConfig.autoProgress]);

  // Handle panel navigation from external components
  const handlePanelNavigation = useCallback((event: CustomEvent) => {
    const targetPanel = event.detail.panelNumber;
    navigateToPanel(targetPanel);
  }, []);

  // Navigate to specific panel
  const navigateToPanel = useCallback((panelNumber: number) => {
    if (panelNumber < 1 || panelNumber > state.totalPanels || panelNumber === state.currentPanel) {
      return;
    }

    setState(prev => ({
      ...prev,
      currentPanel: panelNumber,
      panels: prev.panels.map((panel, index) => ({
        ...panel,
        isActive: index + 1 === panelNumber
      }))
    }));

    updatePanelDisplay(panelNumber);
    triggerPanelEffects(panelNumber);

    // Call callbacks
    onPanelChange?.(panelNumber);
    onNavigateToPanel?.(panelNumber);

    // Reset auto progress timer
    if (mergedConfig.autoProgress) {
      resetAutoProgress();
    }
  }, [state.currentPanel, state.totalPanels, mergedConfig.autoProgress, onPanelChange, onNavigateToPanel]);

  // Update panel display
  const updatePanelDisplay = useCallback((panelNumber: number) => {
    const comicStrip = elementsRef.current.comicStrip;
    if (!comicStrip) return;

    // Update comic strip position
    const offset = -((panelNumber - 1) * 20); // 20% per panel
    comicStrip.style.setProperty('--strip-offset', `${offset}%`);
    comicStrip.className = `${styles.comicStrip} ${styles[`panel${panelNumber}Active`]}`;

    // Update active panel
    elementsRef.current.comicPanels.forEach((panel, index) => {
      panel.classList.toggle(styles.active, index + 1 === panelNumber);
    });

    setState(prev => ({ ...prev, stripOffset: offset }));

    // Emit panel change event
    const event = new CustomEvent('panelChanged', {
      detail: { panelNumber, totalPanels: state.totalPanels }
    });
    document.dispatchEvent(event);
  }, [state.totalPanels]);

  // Trigger panel-specific effects
  const triggerPanelEffects = useCallback((panelNumber: number) => {
    const panel = elementsRef.current.comicPanels[panelNumber - 1];
    if (!panel) return;

    // Animate speech bubble
    const speechBubble = panel.querySelector(`.${styles.speechBubble}`) as HTMLElement;
    if (speechBubble && mergedConfig.enableSpeechBubbles) {
      speechBubble.style.animation = 'none';
      speechBubble.offsetHeight; // Trigger reflow
      speechBubble.style.animation = `${styles.bubbleBounce} 2s ease-in-out infinite`;
    }

    // Animate character
    const character = panel.querySelector(`.${styles.character}`) as HTMLElement;
    if (character && mergedConfig.enableCharacterAnimations) {
      character.style.animation = 'none';
      character.offsetHeight; // Trigger reflow
      character.style.animation = `${styles.characterIdle} 3s ease-in-out infinite`;
    }

    // Trigger special panel-specific effects
    if (mergedConfig.enablePanelEffects) {
      triggerSpecialEffects(panelNumber);
    }
  }, [mergedConfig.enableSpeechBubbles, mergedConfig.enableCharacterAnimations, mergedConfig.enablePanelEffects]);

  // Trigger special effects based on panel
  const triggerSpecialEffects = useCallback((panelNumber: number) => {
    const panel = elementsRef.current.comicPanels[panelNumber - 1];
    if (!panel) return;

    const panelData = state.panels[panelNumber - 1];
    if (!panelData) return;

    const effectClass = styles[`effect${panelData.effectType.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join('')}`];

    const effect = panel.querySelector(`.${effectClass}`) as HTMLElement;
    if (effect) {
      effect.style.animation = 'none';
      effect.offsetHeight; // Trigger reflow
      
      // Apply specific animation based on effect type
      switch (panelData.effectType) {
        case 'burst':
          effect.style.animation = `${styles.burstEffect} 2s ease-in-out infinite`;
          break;
        case 'lightning':
          effect.style.animation = `${styles.lightningFlash} 1.5s ease-in-out infinite`;
          break;
        case 'speed-lines':
          effect.style.animation = `${styles.speedLines} 1s linear infinite`;
          break;
        case 'sparkle':
          effect.style.animation = `${styles.sparkleGlow} 2s ease-in-out infinite`;
          break;
        case 'celebration':
          effect.style.animation = `${styles.celebrationFloat} 4s ease-in-out infinite`;
          break;
      }
    }
  }, [state.panels]);

  // Update scroll parallax for individual elements
  const updateScrollParallax = useCallback(() => {
    const scrollProgress = state.scrollY * mergedConfig.scrollSpeed;

    // Apply different parallax speeds to different elements
    elementsRef.current.characters.forEach((character, index) => {
      const speed = 0.2 + (index % 3) * 0.1;
      const offset = scrollProgress * speed;
      character.style.transform = `translateY(${offset}px)`;
    });

    elementsRef.current.speechBubbles.forEach((bubble, index) => {
      const speed = 0.1 + (index % 2) * 0.05;
      const offset = scrollProgress * speed;
      bubble.style.transform = `translateY(${-offset}px)`;
    });
  }, [state.scrollY, mergedConfig.scrollSpeed]);

  // Stagger character animations
  const staggerCharacterAnimations = useCallback(() => {
    elementsRef.current.characters.forEach((character, index) => {
      const delay = index * 0.5;
      character.style.animationDelay = `${delay}s`;
    });

    elementsRef.current.speechBubbles.forEach((bubble, index) => {
      const delay = index * 0.3;
      bubble.style.animationDelay = `${delay}s`;
    });
  }, []);

  // Initialize panel effects
  const initializePanelEffects = useCallback(() => {
    elementsRef.current.panelEffects.forEach((effectContainer, index) => {
      const delay = index * 0.2;
      effectContainer.style.animationDelay = `${delay}s`;
    });
  }, []);

  // Start animation loop
  const startAnimation = useCallback(() => {
    if (state.isAnimating) return;

    setState(prev => ({ ...prev, isAnimating: true }));
    animate();
  }, [state.isAnimating]);

  // Pause animation
  const pauseAnimation = useCallback(() => {
    setState(prev => {
      if (prev.animationFrame) {
        cancelAnimationFrame(prev.animationFrame);
      }
      return { ...prev, isAnimating: false, animationFrame: null };
    });
  }, []);

  // Main animation loop
  const animate = useCallback(() => {
    if (!state.isAnimating) return;

    updateContinuousEffects();

    const animationFrame = requestAnimationFrame(animate);
    setState(prev => ({ ...prev, animationFrame }));
  }, [state.isAnimating]);

  // Update continuous effects
  const updateContinuousEffects = useCallback(() => {
    const time = performance.now() * 0.001;

    // Subtle color shifts for panels
    elementsRef.current.comicPanels.forEach((panel, index) => {
      const hueShift = Math.sin(time + index) * 5;
      panel.style.filter = `hue-rotate(${hueShift}deg)`;
    });
  }, []);

  // Start auto progress
  const startAutoProgress = useCallback(() => {
    stopAutoProgress(); // Clear any existing timer

    const timer = setInterval(() => {
      setState(prev => {
        let nextPanel = prev.currentPanel + 1;

        if (nextPanel > prev.totalPanels) {
          if (mergedConfig.loopAnimation) {
            nextPanel = 1;
          } else {
            stopAutoProgress();
            return prev;
          }
        }

        navigateToPanel(nextPanel);
        return prev;
      });
    }, mergedConfig.autoProgressSpeed);

    setState(prev => ({ ...prev, autoProgressTimer: timer }));
  }, [mergedConfig.loopAnimation, mergedConfig.autoProgressSpeed, navigateToPanel]);

  // Stop auto progress
  const stopAutoProgress = useCallback(() => {
    setState(prev => {
      if (prev.autoProgressTimer) {
        clearInterval(prev.autoProgressTimer);
      }
      return { ...prev, autoProgressTimer: null };
    });
  }, []);

  // Reset auto progress
  const resetAutoProgress = useCallback(() => {
    if (mergedConfig.autoProgress) {
      stopAutoProgress();
      startAutoProgress();
    }
  }, [mergedConfig.autoProgress, stopAutoProgress, startAutoProgress]);

  // Play full story
  const playFullStory = useCallback(() => {
    let currentPanel = 1;

    const playNext = () => {
      navigateToPanel(currentPanel);
      currentPanel++;

      if (currentPanel <= state.totalPanels) {
        setTimeout(playNext, mergedConfig.autoProgressSpeed);
      }
    };

    playNext();
  }, [state.totalPanels, mergedConfig.autoProgressSpeed, navigateToPanel]);

  // Update panel content
  const updatePanelContent = useCallback((panelNumber: number, content: Partial<ComicPanelData>) => {
    setState(prev => ({
      ...prev,
      panels: prev.panels.map((panel, index) =>
        index + 1 === panelNumber ? { ...panel, ...content } : panel
      )
    }));
  }, []);

  // Get performance metrics
  const getPerformanceMetrics = useCallback(() => ({
    currentPanel: state.currentPanel,
    totalPanels: state.totalPanels,
    isAnimating: state.isAnimating,
    autoProgressActive: !!state.autoProgressTimer,
    scrollPosition: state.scrollY,
    lastScrollTime: state.lastScrollTime
  }), [state]);

  // Initialize bound methods
  useEffect(() => {
    boundMethodsRef.current = {
      handleScroll: throttle(handleScroll, 16),
      handleResize: throttle(handleResize, 250),
      handleVisibilityChange,
      handlePanelNavigation,
      animate
    };
  }, [handleScroll, handleResize, handleVisibilityChange, handlePanelNavigation, animate, throttle]);

  // Setup component
  useEffect(() => {
    findElements();
    
    const boundMethods = boundMethodsRef.current!;

    // Setup event listeners
    window.addEventListener('scroll', boundMethods.handleScroll, { passive: true });
    window.addEventListener('resize', boundMethods.handleResize);
    document.addEventListener('visibilitychange', boundMethods.handleVisibilityChange);
    document.addEventListener('navigateToPanel', boundMethods.handlePanelNavigation as EventListener);

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        pauseAnimation();
        stopAutoProgress();
      } else {
        startAnimation();
        if (mergedConfig.autoProgress) {
          startAutoProgress();
        }
      }
    };

    prefersReducedMotion.addEventListener('change', handleReducedMotionChange);

    // Initialize if reduced motion is not preferred
    if (!prefersReducedMotion.matches) {
      setTimeout(() => {
        updatePanelDisplay(state.currentPanel);
        staggerCharacterAnimations();
        initializePanelEffects();
        startAnimation();

        if (mergedConfig.autoProgress) {
          startAutoProgress();
        }
      }, 100);
    }

    return () => {
      pauseAnimation();
      stopAutoProgress();

      window.removeEventListener('scroll', boundMethods.handleScroll);
      window.removeEventListener('resize', boundMethods.handleResize);
      document.removeEventListener('visibilitychange', boundMethods.handleVisibilityChange);
      document.removeEventListener('navigateToPanel', boundMethods.handlePanelNavigation as EventListener);
      prefersReducedMotion.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  // Expose methods through ref
  useImperativeHandle(ref, () => ({
    navigateToPanel,
    startAutoProgress,
    stopAutoProgress,
    resetAutoProgress,
    playFullStory,
    triggerPanelEffects,
    updatePanelContent,
    getPerformanceMetrics,
    state
  }), [
    navigateToPanel,
    startAutoProgress,
    stopAutoProgress,
    resetAutoProgress,
    playFullStory,
    triggerPanelEffects,
    updatePanelContent,
    getPerformanceMetrics,
    state
  ]);

  return (
    <div 
      className={`${styles.backgroundContainer} ${className}`}
      data-testid={testId}
    >
      <div className={styles.comicStrip}>
        {state.panels.map((panel, index) => (
          <div
            key={panel.id}
            className={`${styles.comicPanel} ${styles[`panel${panel.id}`]} ${panel.isActive ? styles.active : ''}`}
            data-panel={panel.id}
            style={{ background: panel.backgroundColor }}
          >
            <div className={styles.panelContent}>
              {mergedConfig.enableSpeechBubbles && (
                <div 
                  className={`${styles.speechBubble} ${styles[`bubble${panel.speechBubblePosition.charAt(0).toUpperCase() + panel.speechBubblePosition.slice(1)}`]}`}
                >
                  {panel.speechText}
                </div>
              )}
              
              {mergedConfig.enableCharacterAnimations && (
                <div className={`${styles.character} ${styles[`character${panel.characterType.charAt(0).toUpperCase() + panel.characterType.slice(1)}`]}`} />
              )}
              
              {mergedConfig.enablePanelEffects && (
                <div className={styles.panelEffects}>
                  <div className={styles[`effect${panel.effectType.split('-').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join('')}`]} />
                </div>
              )}
            </div>
            <div className={styles.panelBorder} />
          </div>
        ))}
      </div>
    </div>
  );
});

ComicPanelBackground.displayName = 'ComicPanelBackground';

export default ComicPanelBackground;