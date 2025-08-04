export interface BouncingCharactersConfig {
  bounceTypes?: string[];
  stochasticVariation?: number;
  clickBounceEnabled?: boolean;
  hoverEffects?: boolean;
  autoStart?: boolean;
  bounceDuration?: string;
  bounceHeight?: string;
  rippleEffect?: boolean;
  waveEffects?: string[];
  wordHighlight?: boolean;
}

export interface MountainBackgroundConfig {
  parallaxIntensity?: number;
  fogOpacity?: number;
  mountainLayers?: number;
  fogLayers?: number;
  colorShiftEnabled?: boolean;
  weatherEffects?: string[];
  timeOfDayModes?: string[];
  interactiveMountains?: boolean;
}

export interface Animation07Config extends BouncingCharactersConfig, MountainBackgroundConfig {
  // Combined configuration for the full animation
  scrollThrottle?: number;
  resizeThrottle?: number;
  reduceMotionSupport?: boolean;
  mobileOptimizations?: boolean;
  visibilityOptimization?: boolean;
}

export interface CharacterState {
  char: string;
  originalChar: string;
  bounceType: string;
  delay: number;
  isHovered: boolean;
  isClicked: boolean;
  index: number;
}

export interface MountainLayer {
  id: string;
  paths: string;
  fill: string;
  className: string;
  animationDelay?: string;
}

export interface FogLayer {
  id: string;
  ellipses: Array<{
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    opacity: number;
  }>;
  className: string;
  animationDelay?: string;
}

export interface WeatherEffect {
  type: 'rain' | 'snow' | 'mist';
  intensity: number;
  particleCount: number;
}

export interface TimeOfDay {
  name: 'dawn' | 'day' | 'sunset' | 'night';
  background: string;
  mountainColors: string[];
  fogOpacity: number;
}

export interface Animation07Ref {
  startAnimation: () => void;
  pauseAnimation: () => void;
  shuffleBounceTypes: () => void;
  setGlobalBounceSpeed: (multiplier: number) => void;
  highlightWord: (wordIndex: number) => void;
  createWaveEffect: (direction?: 'left-to-right' | 'right-to-left' | 'center-out') => void;
  setTimeOfDay: (timeOfDay: TimeOfDay['name']) => void;
  addWeatherEffect: (weather: WeatherEffect['type']) => void;
  removeWeatherEffects: () => void;
  getPerformanceMetrics: () => object;
  isAnimating: boolean;
}

export interface StochasticBounce {
  bounceType: string;
  delay: number;
  duration: number;
}

export interface ParallaxOffset {
  x: number;
  y: number;
}