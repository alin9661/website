'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AnimationRegistryItem, AnimationComponentProps } from '../types';

interface AnimationRegistryContextType {
  animations: AnimationRegistryItem[];
  registerAnimation: (animation: AnimationRegistryItem) => void;
  getAnimation: (id: string) => AnimationRegistryItem | undefined;
  getAllAnimations: () => AnimationRegistryItem[];
  isLoaded: boolean;
}

const AnimationRegistryContext = createContext<AnimationRegistryContextType | undefined>(undefined);

export const useAnimationRegistry = () => {
  const context = useContext(AnimationRegistryContext);
  if (!context) {
    throw new Error('useAnimationRegistry must be used within an AnimationRegistryProvider');
  }
  return context;
};

interface AnimationRegistryProviderProps {
  children: React.ReactNode;
}

export const AnimationRegistryProvider: React.FC<AnimationRegistryProviderProps> = ({ children }) => {
  const [animations, setAnimations] = useState<AnimationRegistryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Initialize animation registry with metadata
    const initializeAnimations = async () => {
      const animationConfigs: Omit<AnimationRegistryItem, 'component'>[] = [
        {
          id: '01',
          name: 'Scrambled Decode with Video Parallax',
          metadata: {
            id: '01',
            name: 'Scrambled Decode',
            description: 'Text appears jumbled, then resolves to legible words with subtle video parallax background',
            tags: ['text-animation', 'video-background', 'parallax', 'decode', 'cyberpunk'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Scrambled → Decode',
            backgroundType: 'Video Parallax'
          },
          config: {
            duration: 2000,
            trigger: 'onMount',
            autoStart: true,
            clickToRestart: true
          },
          backgroundConfig: {
            type: 'video-parallax',
            parallaxIntensity: 0.3,
            throttleDelay: 16,
            mobileOptimizations: true,
            fallbackGradient: {
              colors: ['#1a1a2e', '#16213e', '#0f3460'],
              direction: '45deg'
            }
          },
          previewImage: '/animations/preview-01.jpg',
          demoUrl: '/animations/demo-01'
        },
        {
          id: '02',
          name: '3D Flip with Layered Illustration',
          metadata: {
            id: '02',
            name: '3D Flip',
            description: 'Each keyword flips on the Y-axis like rolling cards with multi-layer SVG artwork moving at varying speeds',
            tags: ['3d-transform', 'flip', 'svg-layers', 'perspective'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Rotating 3-D Flip',
            backgroundType: 'Layered Illustration'
          },
          config: {
            duration: 1500,
            trigger: 'onHover',
            autoStart: false
          },
          backgroundConfig: {
            type: 'svg-layers',
            parallaxIntensity: 0.4
          }
        },
        {
          id: '03',
          name: 'Morphing with Starfield',
          metadata: {
            id: '03',
            name: 'Morphing Text',
            description: 'One phrase smoothly warps into the next with infinite star-scatter giving depth to space theme',
            tags: ['morphing', 'starfield', 'canvas', 'space'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Morphing / Cross-fade',
            backgroundType: 'Starfield / Space'
          },
          config: {
            duration: 3000,
            trigger: 'onScroll',
            loop: true
          },
          backgroundConfig: {
            type: 'canvas-starfield',
            parallaxIntensity: 0.2
          }
        },
        {
          id: '04',
          name: 'Stroke Drawing with Waves',
          metadata: {
            id: '04',
            name: 'Stroke Drawing',
            description: 'Outlines of letters are hand-drawn before filling with SVG sine-wave layers creating ocean vibe',
            tags: ['stroke-animation', 'svg-path', 'waves', 'drawing'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Stroke-Drawing',
            backgroundType: 'Waves / Fluid Horizons'
          },
          config: {
            duration: 4000,
            trigger: 'onScroll'
          },
          backgroundConfig: {
            type: 'waves'
          }
        },
        {
          id: '05',
          name: 'Neon Glow with Isometric Cityscape',
          metadata: {
            id: '05',
            name: 'Neon Glow',
            description: 'Letters emit periodic glow that ramps up & down with 3-D isometric buildings sliding at different rates',
            tags: ['neon', 'glow', 'isometric', 'cityscape'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Neon Glow Pulse',
            backgroundType: 'Isometric Cityscape'
          },
          config: {
            duration: 2500,
            trigger: 'onMount',
            loop: true
          },
          backgroundConfig: {
            type: 'isometric',
            parallaxIntensity: 0.5
          }
        },
        {
          id: '06',
          name: 'Liquid Fill with Zoom Photography',
          metadata: {
            id: '06',
            name: 'Liquid Fill',
            description: 'Color "water" rises inside hollow typography with background photo slowly zooming in as user scrolls',
            tags: ['liquid', 'fill', 'clip-path', 'photo-zoom'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Liquid Fill',
            backgroundType: 'Scroll-Zoom Photography'
          },
          config: {
            duration: 3500,
            trigger: 'onScroll'
          },
          backgroundConfig: {
            type: 'photo-zoom',
            parallaxIntensity: 0.1
          }
        },
        {
          id: '07',
          name: 'Bouncing Characters with Mountains',
          metadata: {
            id: '07',
            name: 'Bouncing Characters',
            description: 'Individual letters hop in subtle stochastic fashion with mountains parallax + translucent fog layers drifting',
            tags: ['bounce', 'characters', 'mountains', 'fog', 'stochastic'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Bouncing Characters',
            backgroundType: 'SVG Mountains with Fog'
          },
          config: {
            duration: 2000,
            trigger: 'onMount',
            loop: true
          },
          backgroundConfig: {
            type: 'mountains',
            parallaxIntensity: 0.3
          }
        },
        {
          id: '08',
          name: 'Slide Up with Water Ripple',
          metadata: {
            id: '08',
            name: 'Slide Up',
            description: 'Each line animates when it enters the viewport with mouse/touch creating ripple distortions',
            tags: ['slide-up', 'ripples', 'viewport', 'canvas'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Scroll-Triggered Slide-Up',
            backgroundType: 'Water‐Ripple Canvas'
          },
          config: {
            trigger: 'onScroll',
            duration: 1000
          },
          backgroundConfig: {
            type: 'ripples'
          }
        },
        {
          id: '09',
          name: '3D Parallax with Comic Panels',
          metadata: {
            id: '09',
            name: '3D Parallax',
            description: 'Foreground letters move faster than background shadow with side-scrolling panels revealing storyboard narrative',
            tags: ['3d-parallax', 'comic', 'depth', 'panels'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: '3-D Depth Parallax Text',
            backgroundType: 'Horizontal Comic Panels'
          },
          config: {
            trigger: 'onScroll',
            duration: 2500
          },
          backgroundConfig: {
            type: 'comic-panels',
            parallaxIntensity: 0.6
          }
        },
        {
          id: '10',
          name: 'Particle Dissolve with Color Gradient',
          metadata: {
            id: '10',
            name: 'Particle Dissolve',
            description: 'Text breaks into particles then re-forms elsewhere with hue rotating subtly in response to scroll position',
            tags: ['particles', 'dissolve', 'gradient', 'canvas'],
            version: '1.0.0',
            created: '2025-08-01',
            animationType: 'Particle Dissolve / Assemble',
            backgroundType: 'Color-Shift Gradient'
          },
          config: {
            trigger: 'onScroll',
            duration: 4000
          },
          backgroundConfig: {
            type: 'gradient',
            parallaxIntensity: 0.2
          }
        }
      ];

      const registryItems: AnimationRegistryItem[] = animationConfigs.map(config => ({
        ...config,
        component: React.lazy(() => 
          import(`../../components/animations/Animation${config.id}/Animation${config.id}`)
            .catch(() => import('./FallbackAnimation'))
        )
      }));

      setAnimations(registryItems);
      setIsLoaded(true);
    };

    initializeAnimations();
  }, []);

  const registerAnimation = (animation: AnimationRegistryItem) => {
    setAnimations(prev => {
      const existing = prev.find(a => a.id === animation.id);
      if (existing) {
        return prev.map(a => a.id === animation.id ? animation : a);
      }
      return [...prev, animation];
    });
  };

  const getAnimation = (id: string) => {
    return animations.find(animation => animation.id === id);
  };

  const getAllAnimations = () => {
    return [...animations];
  };

  const value: AnimationRegistryContextType = {
    animations,
    registerAnimation,
    getAnimation,
    getAllAnimations,
    isLoaded
  };

  return (
    <AnimationRegistryContext.Provider value={value}>
      {children}
    </AnimationRegistryContext.Provider>
  );
};