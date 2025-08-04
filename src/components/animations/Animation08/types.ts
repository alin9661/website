// Animation 08: Slide Up with Water Ripple Types

export interface SlideUpAnimationConfig {
  threshold?: number;
  rootMargin?: string;
  staggerDelay?: number;
  animationDuration?: number;
  slideDistance?: string;
  easing?: string;
  observeOnce?: boolean;
  autoStart?: boolean;
}

export interface WaterRippleConfig {
  sensitivity?: number;
  dampening?: number;
  rippleRadius?: number;
  rippleSpeed?: number;
  maxRipples?: number;
  autoRipples?: boolean;
  autoRippleInterval?: number;
  colorIntensity?: number;
  waterColors?: {
    base: string;
    surface: string;
    ripple: string;
  };
}

export interface PerformanceConfig {
  throttleMouseEvents?: number;
  throttleResizeEvents?: number;
  enableGPUAcceleration?: boolean;
  reduceMotionSupport?: boolean;
  mobileOptimizations?: boolean;
  devicePixelRatioOptimization?: boolean;
}

export interface InteractiveConfig {
  mouseRipples?: boolean;
  touchRipples?: boolean;
  multiTouch?: boolean;
  clickToCreate?: boolean;
  hoverEffects?: boolean;
  ripplePatterns?: Array<'circle' | 'spiral' | 'wave'>;
}

export interface ResponsiveSettings {
  slideDistance?: string;
  animationDuration?: number;
  maxRipples?: number;
  waterOpacity?: number;
}

export interface ResponsiveConfig {
  mobile?: ResponsiveSettings;
  tablet?: ResponsiveSettings;
  desktop?: ResponsiveSettings;
}

export interface Animation08Config extends SlideUpAnimationConfig {
  background?: WaterRippleConfig;
  performance?: PerformanceConfig;
  interactive?: InteractiveConfig;
  responsive?: ResponsiveConfig;
}

// Animation State Interfaces
export interface SlideUpAnimationState {
  isInitialized: boolean;
  observer: IntersectionObserver | null;
  animatedElements: Set<number>;
  pendingAnimations: NodeJS.Timeout[];
  isAnimating: boolean;
}

export interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  opacity: number;
  age: number;
  color: string;
  size: 'small' | 'medium' | 'large';
}

export interface CanvasState {
  width: number;
  height: number;
  mouseX: number;
  mouseY: number;
  isMouseDown: boolean;
  devicePixelRatio: number;
}

export interface WaterRippleState {
  isAnimating: boolean;
  canvasState: CanvasState;
  ripples: Ripple[];
  lastInteractionTime: number;
  autoRippleTimeout: NodeJS.Timeout | null;
  animationFrame: number | null;
}

// Component Props Interfaces
export interface SlideUpTextProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  variant?: 'default' | 'fast' | 'slow' | 'bounce';
  interactive?: boolean;
  onClick?: () => void;
  'data-testid'?: string;
}

export interface WaterRippleBackgroundProps {
  config?: WaterRippleConfig;
  className?: string;
  onRippleCreate?: (x: number, y: number, size: string) => void;
  'data-testid'?: string;
}

export interface Animation08Props {
  config?: Animation08Config;
  className?: string;
  content?: {
    title?: string;
    subtitle?: string;
    theme?: string;
  };
  onAnimationStart?: (element: HTMLElement) => void;
  onAnimationComplete?: () => void;
  'data-testid'?: string;
}

// Hook Return Types
export interface UseSlideUpAnimation {
  startAnimation: () => void;
  resetAnimation: () => void;
  triggerStaggeredAnimation: (elements: HTMLElement[]) => void;
  animateElementManually: (selector: string, delay?: number) => void;
  createWaveEffect: (direction?: 'top-to-bottom' | 'bottom-to-top' | 'center-out', delay?: number) => void;
  resetAllAnimations: () => void;
  getPerformanceMetrics: () => {
    totalElements: number;
    animatedElements: number;
    pendingAnimations: number;
    observerActive: boolean;
    isInitialized: boolean;
  };
  state: SlideUpAnimationState;
}

export interface UseWaterRipple {
  startAnimation: () => void;
  pauseAnimation: () => void;
  createRipple: (x: number, y: number, size?: 'small' | 'medium' | 'large') => void;
  createRipplePattern: (pattern?: 'circle' | 'spiral' | 'wave', centerX?: number, centerY?: number) => void;
  setWaterColor: (color: string) => void;
  getPerformanceMetrics: () => {
    activeRipples: number;
    isAnimating: boolean;
    canvasSize: string;
    devicePixelRatio: number;
    lastInteractionTime: number;
  };
  state: WaterRippleState;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

// Event Handler Types
export type RippleEventHandler = (event: MouseEvent | TouchEvent) => void;
export type ResizeEventHandler = () => void;
export type VisibilityChangeHandler = () => void;
export type IntersectionHandler = (entries: IntersectionObserverEntry[]) => void;

// Utility Types
export type RippleSize = 'small' | 'medium' | 'large';
export type RipplePattern = 'circle' | 'spiral' | 'wave';
export type AnimationPhase = 'idle' | 'animating' | 'complete';
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

// Ref Types
export interface Animation08Ref {
  startAnimation: () => void;
  stopAnimation: () => void;
  resetAnimation: () => void;
  createRipple: (x: number, y: number, size?: RippleSize) => void;
  createRipplePattern: (pattern?: RipplePattern) => void;
  isAnimating: boolean;
  getMetrics: () => {
    slideUp: ReturnType<UseSlideUpAnimation['getPerformanceMetrics']>;
    waterRipple: ReturnType<UseWaterRipple['getPerformanceMetrics']>;
  };
}