export interface AnimationComponentProps {
  text: string | string[];
  className?: string;
  onAnimationComplete?: () => void;
  config?: AnimationConfig;
  isVisible?: boolean;
  enableReducedMotion?: boolean;
}

export interface AnimationConfig {
  duration?: number;
  delay?: number;
  loop?: boolean;
  trigger?: 'onMount' | 'onScroll' | 'onHover' | 'manual';
  performance?: 'low' | 'medium' | 'high';
  autoStart?: boolean;
  clickToRestart?: boolean;
}

export interface AnimationComponent {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setConfig: (config: Partial<AnimationConfig>) => void;
}

export interface BackgroundConfig {
  type: 'video-parallax' | 'svg-layers' | 'canvas-starfield' | 'waves' | 'isometric' | 'photo-zoom' | 'mountains' | 'ripples' | 'comic-panels' | 'gradient';
  parallaxIntensity?: number;
  videoSources?: string[];
  fallbackGradient?: {
    colors: string[];
    direction?: string;
  };
  throttleDelay?: number;
  mobileOptimizations?: boolean;
}

export interface AnimationMetadata {
  id: string;
  name: string;
  description: string;
  tags: string[];
  version: string;
  created: string;
  animationType: string;
  backgroundType: string;
}

export interface PerformanceMetrics {
  fps: number;
  paintTime: number;
  bundleSize: number;
  isOptimized: boolean;
}

export interface AnimationRegistryItem {
  id: string;
  name: string;
  component: React.LazyExoticComponent<React.ComponentType<AnimationComponentProps>>;
  metadata: AnimationMetadata;
  config: AnimationConfig;
  backgroundConfig: BackgroundConfig;
  previewImage?: string;
  demoUrl?: string;
}