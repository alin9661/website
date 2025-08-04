'use client';

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { AnimationComponentProps } from '../../../shared/types';
import { Animation09Props, Animation09Ref, Animation09Config, defaultPanels } from './types';
import { useAnimation09 } from './hooks/useAnimation09';
import ComicPanelBackground from './ComicPanelBackground';
import styles from './Animation09.module.css';

const defaultConfig: Animation09Config = {
  depthLayers: 3,
  parallaxIntensity: 0.4,
  rotationEnabled: true,
  shadowOffset: 8,
  mouseFollowEnabled: true,
  scrollParallaxEnabled: true,
  autoRotation: false,
  autoRotationSpeed: 0.02,
  textPerspective: 1000,
  depthDistance: 50,
  background: {
    scrollSpeed: 0.5,
    panelSpacing: 100,
    autoProgress: false,
    autoProgressSpeed: 5000,
    loopAnimation: true,
    transitionDuration: 800,
    totalPanels: 5,
    enableSpeechBubbles: true,
    enableCharacterAnimations: true,
    enablePanelEffects: true
  },
  performance: {
    throttleMouseEvents: 16,
    throttleScrollEvents: 16,
    throttleResizeEvents: 250,
    enableGPUAcceleration: true,
    reduceMotionSupport: true,
    mobileOptimizations: true,
    enableVisibilityOptimization: true
  },
  interactive: {
    mouseTracking: true,
    touchSupport: true,
    panelNavigation: true,
    clickToNavigate: true,
    hoverEffects: true,
    keyboardNavigation: true
  },
  responsive: {
    mobile: {
      depthDistance: 30,
      parallaxIntensity: 0.2,
      shadowOffset: 4,
      textPerspective: 800,
      panelSpacing: 80,
      enableRotation: false
    },
    tablet: {
      depthDistance: 40,
      parallaxIntensity: 0.3,
      shadowOffset: 6,
      textPerspective: 900,
      panelSpacing: 90,
      enableRotation: true
    },
    desktop: {
      depthDistance: 50,
      parallaxIntensity: 0.4,
      shadowOffset: 8,
      textPerspective: 1000,
      panelSpacing: 100,
      enableRotation: true
    },
    ultrawide: {
      depthDistance: 80,
      parallaxIntensity: 0.5,
      shadowOffset: 12,
      textPerspective: 1500,
      panelSpacing: 120,
      enableRotation: true
    }
  }
};

const defaultContent = {
  title: 'DIMENSION',
  subtitle: 'Exploring Depth in Digital Space',
  sections: [
    {
      title: 'Stories unfold',
      texts: ['Frame by frame']
    },
    {
      title: 'Each panel reveals',
      texts: ['New dimensions']
    }
  ],
  features: [
    '3D Depth Layers',
    'Comic Storytelling',
    'Parallax Motion',
    'Interactive Navigation'
  ],
  theme: '3d-parallax-comic'
};

// Component can accept both the standard AnimationComponentProps and custom Animation09Props
type CombinedProps = AnimationComponentProps & Partial<Animation09Props>;

const Animation09 = forwardRef<Animation09Ref, CombinedProps>(({
  // AnimationComponentProps
  text,
  className = '',
  onAnimationComplete,
  config = {},
  isVisible = true,
  enableReducedMotion = false,
  
  // Custom Animation09Props  
  content = defaultContent,
  panels = defaultPanels,
  onAnimationStart,
  onPanelChange,
  'data-testid': testId = 'animation-09'
}, ref) => {
  const comicPanelRef = useRef<any>(null);
  const mergedConfig = { ...defaultConfig, ...config };
  
  // Check for reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  const text3DAnimation = useAnimation09({
    config: mergedConfig,
    isVisible,
    enableReducedMotion: enableReducedMotion || prefersReducedMotion,
    onAnimationStart,
    onAnimationComplete
  });

  // Expose methods through ref
  useImperativeHandle(ref, () => ({
    startAnimation: text3DAnimation.startAnimation,
    pauseAnimation: text3DAnimation.pauseAnimation,
    resetAnimation: text3DAnimation.resetAllTransforms,
    navigateToPanel: text3DAnimation.navigateToPanel,
    createWaveEffect: text3DAnimation.createGlobalWaveEffect,
    setParallaxIntensity: text3DAnimation.setParallaxIntensity,
    toggleAutoRotation: text3DAnimation.toggleAutoRotation,
    isAnimating: text3DAnimation.state.isAnimating,
    currentPanel: text3DAnimation.state.currentPanel,
    getMetrics: () => ({
      text3D: text3DAnimation.getPerformanceMetrics(),
      comicPanels: comicPanelRef.current?.getPerformanceMetrics() || {
        currentPanel: 1,
        totalPanels: 5,
        isAnimating: false,
        autoProgressActive: false,
        scrollPosition: 0,
        lastScrollTime: 0
      }
    })
  }), [text3DAnimation]);

  const handlePanelChange = (panelNumber: number) => {
    onPanelChange?.(panelNumber);
  };

  const handleNavigateToPanel = (panelNumber: number) => {
    text3DAnimation.navigateToPanel(panelNumber);
  };

  // Handle text prop for compatibility with AnimationComponentProps
  const displayContent = text ? {
    title: Array.isArray(text) ? text[0] || content.title : text,
    subtitle: Array.isArray(text) ? text[1] || content.subtitle : content.subtitle,
    sections: content.sections || [],
    features: content.features || [],
    theme: content.theme
  } : content;

  return (
    <div className={`${styles.animationContainer} ${className}`} data-testid={testId}>
      {/* Comic Panel Background */}
      <ComicPanelBackground
        ref={comicPanelRef}
        config={mergedConfig.background}
        panels={panels}
        onPanelChange={handlePanelChange}
        onNavigateToPanel={handleNavigateToPanel}
        data-testid={`${testId}-background`}
      />
      
      {/* 3D Parallax Text Content */}
      <div className={styles.contentContainer} data-testid={`${testId}-content`}>
        {/* Hero Section with Multi-Layer 3D Text */}
        <section className={styles.heroSection}>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <h1 className={`${styles.text3dBackground} text-3d-background`}>
              {displayContent.title}
            </h1>
            <h1 className={`${styles.text3dShadow} text-3d-shadow`}>
              {displayContent.title}
            </h1>
            <h1 className={`${styles.text3dForeground} text-3d-foreground`}>
              {displayContent.title}
            </h1>
          </div>
          <div className={`${styles.subtitleContainer} ${styles.text3dContainer} text-3d-container`}>
            <p className={`${styles.text3dBackground} text-3d-background`}>
              {displayContent.subtitle}
            </p>
            <p className={`${styles.text3dShadow} text-3d-shadow`}>
              {displayContent.subtitle}
            </p>
            <p className={`${styles.text3dForeground} text-3d-foreground`}>
              {displayContent.subtitle}
            </p>
          </div>
        </section>

        {/* Content Sections with Layered 3D Text */}
        {displayContent.sections.map((section, sectionIndex) => (
          <section key={sectionIndex} className={styles.contentSection}>
            <div className={`${styles.text3dContainer} text-3d-container`}>
              <div className={`${styles.text3dBackground} text-3d-background`}>
                {section.title}
              </div>
              <div className={`${styles.text3dShadow} text-3d-shadow`}>
                {section.title}
              </div>
              <div className={`${styles.text3dForeground} text-3d-foreground`}>
                {section.title}
              </div>
            </div>
            {section.texts.map((text, textIndex) => (
              <div key={textIndex} className={`${styles.text3dContainer} text-3d-container`}>
                <div className={`${styles.text3dBackground} text-3d-background`}>
                  {text}
                </div>
                <div className={`${styles.text3dShadow} text-3d-shadow`}>
                  {text}
                </div>
                <div className={`${styles.text3dForeground} text-3d-foreground`}>
                  {text}
                </div>
              </div>
            ))}
          </section>
        ))}

        {/* Interactive Navigation */}
        <section className={styles.navigationSection}>
          <div className={`${styles.panelNavigator} panel-navigator`}>
            {panels.map((panel) => (
              <button
                key={panel.id}
                className={`${styles.navButton} nav-button`}
                data-panel={panel.id}
                onClick={() => handleNavigateToPanel(panel.id)}
              >
                {panel.title}
              </button>
            ))}
          </div>
          <div className={styles.scrollIndicator}>
            <div className={styles.indicatorTrack}>
              <div className={`${styles.indicatorThumb} indicator-thumb`}></div>
            </div>
            <span className={styles.indicatorText}>Scroll to explore panels</span>
          </div>
        </section>

        {/* Feature Showcase */}
        <section className={styles.featuresSection}>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Features
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Features
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Features
            </div>
          </div>
          <div className={styles.featureGrid}>
            {displayContent.features.map((feature, index) => (
              <div
                key={index}
                className={`${styles.featureItem} feature-item`}
                data-depth={index + 1}
              >
                <div className={`${styles.text3dContainer} ${styles.small} text-3d-container small`}>
                  <div className={`${styles.text3dBackground} text-3d-background`}>
                    {feature}
                  </div>
                  <div className={`${styles.text3dShadow} text-3d-shadow`}>
                    {feature}
                  </div>
                  <div className={`${styles.text3dForeground} text-3d-foreground`}>
                    {feature}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Additional Content Sections */}
        <section className={styles.contentSection}>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Each animation is carefully choreographed
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Each animation is carefully choreographed
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Each animation is carefully choreographed
            </div>
          </div>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Using 3D perspective with comic storytelling
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Using 3D perspective with comic storytelling
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Using 3D perspective with comic storytelling
            </div>
          </div>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              With mouse tracking and depth perception
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              With mouse tracking and depth perception
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              With mouse tracking and depth perception
            </div>
          </div>
        </section>

        {/* Interactive Demo Section */}
        <section className={styles.contentSection}>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Move your mouse to see the parallax effect
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Move your mouse to see the parallax effect
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Move your mouse to see the parallax effect
            </div>
          </div>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Click navigation buttons for panel transitions
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Click navigation buttons for panel transitions
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Click navigation buttons for panel transitions
            </div>
          </div>
        </section>

        {/* Footer Section */}
        <section className={styles.footerSection}>
          <div className={`${styles.text3dContainer} text-3d-container`}>
            <div className={`${styles.text3dBackground} text-3d-background`}>
              Animation 09: 3D Parallax with Comic Panels
            </div>
            <div className={`${styles.text3dShadow} text-3d-shadow`}>
              Animation 09: 3D Parallax with Comic Panels
            </div>
            <div className={`${styles.text3dForeground} text-3d-foreground`}>
              Animation 09: 3D Parallax with Comic Panels
            </div>
          </div>
        </section>
      </div>
    </div>
  );
});

Animation09.displayName = 'Animation09';

export default Animation09;