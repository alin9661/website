'use client';

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation08Props, Animation08Ref, Animation08Config } from './types';
import { useAnimation08 } from './hooks/useAnimation08';
import WaterRippleBackground from './WaterRippleBackground';
import styles from './Animation08.module.css';

const defaultConfig: Animation08Config = {
  threshold: 0.3,
  rootMargin: '0px 0px -100px 0px',
  staggerDelay: 150,
  animationDuration: 800,
  slideDistance: '60px',
  easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  observeOnce: true,
  autoStart: true,
  background: {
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
  },
  performance: {
    throttleMouseEvents: 16,
    throttleResizeEvents: 250,
    enableGPUAcceleration: true,
    reduceMotionSupport: true,
    mobileOptimizations: true,
    devicePixelRatioOptimization: true
  },
  interactive: {
    mouseRipples: true,
    touchRipples: true,
    multiTouch: false,
    clickToCreate: true,
    hoverEffects: true,
    ripplePatterns: ['circle', 'spiral', 'wave']
  },
  responsive: {
    mobile: {
      slideDistance: '40px',
      animationDuration: 600,
      maxRipples: 15,
      waterOpacity: 0.8
    },
    tablet: {
      slideDistance: '50px',
      animationDuration: 700,
      maxRipples: 18,
      waterOpacity: 0.85
    },
    desktop: {
      slideDistance: '60px',
      animationDuration: 800,
      maxRipples: 20,
      waterOpacity: 0.9
    }
  }
};

const defaultContent = {
  title: 'EMERGE',
  subtitle: 'FROM THE DEPTHS',
  theme: 'aquatic-emergence'
};

// Component can accept both the standard AnimationComponentProps and custom Animation08Props
type CombinedProps = AnimationComponentProps & Partial<Animation08Props>;

const Animation08 = forwardRef<Animation08Ref, CombinedProps>(({
  // AnimationComponentProps
  text,
  className = '',
  onAnimationComplete,
  config = {},
  isVisible = true,
  enableReducedMotion = false,
  
  // Custom Animation08Props  
  content = defaultContent,
  onAnimationStart,
  'data-testid': testId = 'animation-08'
}, ref) => {
  const waterRippleRef = useRef<any>(null);
  const mergedConfig = { ...defaultConfig, ...config };
  
  // Check for reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  const slideUpAnimation = useAnimation08({
    config: mergedConfig,
    isVisible,
    enableReducedMotion: enableReducedMotion || prefersReducedMotion,
    onAnimationStart,
    onAnimationComplete
  });

  // Expose methods through ref
  useImperativeHandle(ref, () => ({
    startAnimation: slideUpAnimation.startAnimation,
    stopAnimation: slideUpAnimation.resetAnimation,
    resetAnimation: slideUpAnimation.resetAllAnimations,
    createRipple: (x: number, y: number, size = 'medium' as const) => {
      // This would be called on the WaterRippleBackground instance
      // For now, we'll trigger it programmatically
    },
    createRipplePattern: (pattern = 'circle' as const) => {
      // This would trigger pattern creation on the WaterRippleBackground
    },
    isAnimating: slideUpAnimation.state.isAnimating,
    getMetrics: () => ({
      slideUp: slideUpAnimation.getPerformanceMetrics(),
      waterRipple: {
        activeRipples: 0,
        isAnimating: true,
        canvasSize: '0x0',
        devicePixelRatio: 1,
        lastInteractionTime: 0
      }
    })
  }), [slideUpAnimation]);

  const handleRippleCreate = (x: number, y: number, size: string) => {
    // Optional callback when ripples are created
    console.log(`Ripple created at (${x}, ${y}) with size ${size}`);
  };

  // Handle text prop for compatibility with AnimationComponentProps
  const displayContent = text ? {
    title: Array.isArray(text) ? text[0] || content.title : text,
    subtitle: Array.isArray(text) ? text[1] || content.subtitle : content.subtitle,
    theme: content.theme
  } : content;

  return (
    <div className={`${styles.animationContainer} ${className}`} data-testid={testId}>
      {/* Water Ripple Background */}
      <WaterRippleBackground
        ref={waterRippleRef}
        config={mergedConfig.background}
        onRippleCreate={handleRippleCreate}
        data-testid={`${testId}-background`}
      />
      
      {/* Content Container */}
      <div className={styles.contentContainer} data-testid={`${testId}-content`}>
        {/* Hero Section */}
        <section className={styles.heroSection}>
          <h1 
            className={`${styles.mainTitle} ${styles.slideUpText} slide-up-text`}
            data-delay="0"
            data-testid={`${testId}-title`}
          >
            {displayContent.title}
          </h1>
          <h2 
            className={`${styles.subtitle} ${styles.slideUpText} slide-up-text`}
            data-delay="120"
            data-testid={`${testId}-subtitle`}
          >
            {displayContent.subtitle}
          </h2>
        </section>

        {/* Content Sections */}
        <section className={`${styles.contentSection} content-section`}>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="0"
          >
            Watch as each line gracefully slides into view
          </p>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="150"
          >
            Triggered by your scroll position
          </p>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="300"
          >
            While water ripples respond to your touch
          </p>
        </section>

        {/* Interactive Section */}
        <section className={`${styles.interactiveSection} interactive-section`}>
          <p 
            className={`${styles.interactionPrompt} ${styles.slideUpText} slide-up-text`}
            data-delay="0"
          >
            Click or touch the water to create ripples
          </p>
          
          <div className={styles.featureList}>
            <div 
              className={`${styles.featureItem} ${styles.slideUpText} slide-up-text`}
              data-delay="0"
            >
              Viewport Detection
            </div>
            <div 
              className={`${styles.featureItem} ${styles.slideUpText} slide-up-text`}
              data-delay="150"
            >
              Canvas Ripples
            </div>
            <div 
              className={`${styles.featureItem} ${styles.slideUpText} slide-up-text`}
              data-delay="300"
            >
              Touch Optimized
            </div>
            <div 
              className={`${styles.featureItem} ${styles.slideUpText} slide-up-text`}
              data-delay="450"
            >
              Performance Focused
            </div>
          </div>
        </section>

        {/* Additional Content Section */}
        <section className={`${styles.contentSection} content-section`}>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="0"
          >
            Each animation is carefully choreographed
          </p>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="150"
          >
            Using Intersection Observer for optimal performance
          </p>
          <p 
            className={`${styles.textLine} ${styles.slideUpText} slide-up-text`}
            data-delay="300"
          >
            With canvas-based water effects that respond naturally
          </p>
        </section>

        {/* Footer Section */}
        <section className={`${styles.footerSection} footer-section`}>
          <p 
            className={`${styles.credits} ${styles.slideUpText} slide-up-text`}
            data-delay="0"
          >
            Animation 08: Slide Up with Water Ripple
          </p>
        </section>
      </div>
    </div>
  );
});

Animation08.displayName = 'Animation08';

export default Animation08;