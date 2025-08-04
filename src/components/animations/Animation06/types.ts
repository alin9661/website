export interface LiquidFillConfig {
  fillSpeed?: number;
  maxFillHeight?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  scrollSensitivity?: number;
  autoFill?: boolean;
  fillDirection?: 'bottom-to-top' | 'top-to-bottom';
  liquidColors?: string[];
  clipPathSteps?: number;
  clickToRestart?: boolean;
  autoStart?: boolean;
}

export interface PhotoZoomConfig {
  maxZoom?: number;
  minZoom?: number;
  zoomSensitivity?: number;
  parallaxIntensity?: number;
  blurIntensity?: number;
  layerCount?: number;
  photoUrls?: string[];
  fallbackGradients?: string[];
  enableMouseParallax?: boolean;
  mobileOptimizations?: boolean;
  touchOptimizations?: boolean;
}

export interface Animation06Config extends LiquidFillConfig, PhotoZoomConfig {
  // Combined configuration for the full animation
  performance?: {
    useWillChange?: boolean;
    scrollThrottle?: number;
    resizeThrottle?: number;
    reduceMotionSupport?: boolean;
  };
  responsive?: {
    mobileZoomReduction?: number;
    mobileBlurReduction?: number;
    mobileParallaxReduction?: number;
    tabletBreakpoint?: number;
    mobileBreakpoint?: number;
  };
}

export interface LiquidFillState {
  scrollProgress: number;
  fillHeight: number;
  isAnimating: boolean;
  waveOffset: number;
  documentHeight: number;
  viewportHeight: number;
}

export interface PhotoZoomState {
  scrollProgress: number;
  currentZoom: number;
  isAnimating: boolean;
  mouseX: number;
  mouseY: number;
  documentHeight: number;
  viewportHeight: number;
}

export interface WaveData {
  amplitude: number;
  frequency: number;
  phase: number;
  speed: number;
}

export interface Animation06Ref {
  startAnimation: () => void;
  stopAnimation: () => void;
  resetAnimation: () => void;
  updateFillHeight: (height: number) => void;
  updateZoom: (zoom: number) => void;
  isAnimating: boolean;
  scrollProgress: number;
}