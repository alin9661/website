export interface MorphingTextConfig {
  morphDuration?: number;
  autoPlay?: boolean;
  cycleInterval?: number;
  easing?: string;
  fontSize?: number;
  fontFamily?: string;
  letterSpacing?: number;
  clickToRestart?: boolean;
  keyboardControls?: boolean;
}

export interface StarfieldConfig {
  starCount?: number;
  starLayers?: number;
  starSizes?: number[];
  colors?: string[];
  twinkleSpeed?: number;
  driftSpeed?: number;
  useWebGL?: boolean;
  enableShootingStars?: boolean;
  shootingStarInterval?: number;
  mouseParallax?: boolean;
  nebulaEnabled?: boolean;
  nebulaColors?: string[];
  nebulaRotationSpeed?: number;
}

export interface Performance03Config {
  useWebGL?: boolean;
  fallbackToCanvas?: boolean;
  enableHardwareAcceleration?: boolean;
  maxFPS?: number;
  adaptiveQuality?: boolean;
}

export interface Animation03Config extends MorphingTextConfig, StarfieldConfig {
  // Combined configuration for the full animation
  performance?: Performance03Config;
}

export interface TextPath {
  d: string;
  phrase: string;
  width: number;
  height: number;
}

export interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  brightness: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
}

export interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface WebGLBuffers {
  position: WebGLBuffer | null;
  size: WebGLBuffer | null;
  color: WebGLBuffer | null;
  alpha: WebGLBuffer | null;
}

export interface WebGLProgram {
  program: WebGLProgram | null;
  vertexShader: WebGLShader | null;
  fragmentShader: WebGLShader | null;
  locations: {
    position: number;
    size: number;
    color: number;
    alpha: number;
    resolution: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
    mouse: WebGLUniformLocation | null;
  };
}

export interface MorphingState {
  currentIndex: number;
  isPlaying: boolean;
  isMorphing: boolean;
  phrases: string[];
  textPaths: Map<number, TextPath>;
}

export interface StarfieldState {
  stars: Star[];
  shootingStars: ShootingStar[];
  time: number;
  mouseX: number;
  mouseY: number;
  isWebGLSupported: boolean;
  animationId: number | null;
}

export interface CharacterPathMap {
  [key: string]: string;
}

export interface Animation03Ref {
  startMorphing: () => void;
  stopMorphing: () => void;
  nextPhrase: () => void;
  previousPhrase: () => void;
  resetAnimation: () => void;
  isPlaying: boolean;
  isMorphing: boolean;
}

export interface PathInterpolationCallback {
  (interpolatedPath: string, progress: number): void;
}

export interface TextMetrics {
  width: number;
  height: number;
  actualBoundingBoxLeft: number;
  actualBoundingBoxRight: number;
  actualBoundingBoxAscent: number;
  actualBoundingBoxDescent: number;
}