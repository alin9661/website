export interface Animation04Config {
  // Stroke animation settings
  strokeDrawDuration: number;
  strokeWidth: number;
  strokeColor: string;
  drawDelay: number;
  pathSegmentDelay: number;
  
  // Wave animation settings
  waveAmplitude: number;
  waveFrequency: number;
  waveSpeed: number;
  wavePhaseOffset: number;
  
  // Layer configuration
  waveLayers: WaveLayer[];
  
  // Timing and behavior
  autoStart: boolean;
  clickToRestart: boolean;
  loopAnimation: boolean;
  
  // Visual effects
  glowEffect: boolean;
  particleTrail: boolean;
  handDrawnVariation: number; // 0-1, adds randomness to stroke
  
  // Performance
  canvasOptimizations: boolean;
  frameRate: number;
}

export interface WaveLayer {
  id: string;
  amplitude: number;
  frequency: number;
  speed: number;
  color: string;
  opacity: number;
  zIndex: number;
  blendMode?: GlobalCompositeOperation;
  phaseOffset?: number;
}

export interface StrokePathSegment {
  id: string;
  pathData: string;
  length: number;
  startDelay: number;
  duration: number;
  isComplete: boolean;
}

export interface TextPathData {
  character: string;
  pathSegments: StrokePathSegment[];
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Animation04State {
  isAnimating: boolean;
  currentPhase: 'idle' | 'drawing' | 'complete';
  textPaths: TextPathData[];
  wavePhase: number;
  completedSegments: number;
  totalSegments: number;
}

export interface WaveCanvasProps {
  width: number;
  height: number;
  layers: WaveLayer[];
  phase: number;
  isPaused: boolean;
  className?: string;
}

export interface SVGStrokeProps {
  textPaths: TextPathData[];
  config: Animation04Config;
  animationState: Animation04State;
  className?: string;
}

export interface FontMetrics {
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  letterSpacing: number;
  lineHeight: number;
}

// Text-to-path conversion utilities
export interface PathPoint {
  x: number;
  y: number;
  onCurve: boolean;
}

export interface FontGlyph {
  character: string;
  unicode: number;
  advanceWidth: number;
  leftSideBearing: number;
  path: PathPoint[];
}

// Animation timing and easing
export type EasingFunction = (t: number) => number;

export interface AnimationTimeline {
  segments: Array<{
    id: string;
    startTime: number;
    duration: number;
    easing: EasingFunction;
  }>;
  totalDuration: number;
}