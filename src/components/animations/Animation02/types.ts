export interface FlipTextConfig {
  flipDuration?: number;
  staggerDelay?: number;
  autoStart?: boolean;
  clickToRestart?: boolean;
  cycleInterval?: number;
  easing?: string;
  perspectiveDistance?: number;
}

export interface LayeredBackgroundConfig {
  parallaxIntensity?: number;
  mouseParallax?: boolean;
  scrollParallax?: boolean;
  autoGenerate?: boolean;
  shapeCount?: number;
  colorPalette?: string[];
  layerSpeeds?: {
    background: number;
    midground: number;
    foreground: number;
    accents: number;
  };
}

export interface Animation02Config extends FlipTextConfig, LayeredBackgroundConfig {
  // Combined configuration for the full animation
}

export interface TextPair {
  front: string;
  back: string;
}

export interface FlipTextState {
  textPairs: TextPair[];
  currentCycle: number;
  isAnimating: boolean;
  isFlipping: boolean;
}

export interface LayerState {
  id: string;
  speed: number;
  initialTransform: string;
  currentTransform: string;
}

export interface Animation02Ref {
  startAnimation: () => void;
  stopAnimation: () => void;
  resetAnimation: () => void;
  nextCycle: () => void;
  previousCycle: () => void;
  isAnimating: boolean;
}