export interface NeonGlowConfig {
  glowColors?: string[];
  pulseSpeed?: number;
  flickerChance?: number;
  intensityRange?: [number, number];
  colorChangeInterval?: number;
  glowSpread?: number[];
  autoStart?: boolean;
  clickToRestart?: boolean;
}

export interface IsometricCityscapeConfig {
  parallaxIntensity?: number;
  scrollThrottle?: number;
  buildingMovementSpeed?: number;
  colorShiftSpeed?: number;
  depthLayers?: number;
  buildingCount?: number;
  mouseParallax?: boolean;
  scrollParallax?: boolean;
}

export interface Animation05Config extends NeonGlowConfig, IsometricCityscapeConfig {
  // Combined configuration for the full animation
}

export interface NeonTextState {
  currentColorIndex: number;
  isAnimating: boolean;
  pulseDirection: number;
  flickerTimeout: NodeJS.Timeout | null;
  glowIntensity: number;
}

export interface BuildingState {
  originalTransform: string;
  buildingIndex: number;
  depth: number;
  moveSpeed: number;
  floatOffset: number;
  colorOffset: number;
}

export interface CityscapeState {
  scrollY: number;
  isAnimating: boolean;
  animationFrame: number | null;
  lastScrollTime: number;
  colorHue: number;
  mouseX: number;
  mouseY: number;
}

export interface Animation05Ref {
  startAnimation: () => void;
  stopAnimation: () => void;
  resetAnimation: () => void;
  isAnimating: boolean;
  changeColors: () => void;
  triggerFlicker: () => void;
}