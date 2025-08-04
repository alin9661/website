export interface ParticleSystemConfig {
  particleDensity?: number;
  dissolveSpeed?: number;
  reformSpeed?: number;
  particleLifetime?: number;
  gravityStrength?: number;
  windForce?: number;
  colorVariation?: number;
  maxParticles?: number;
}

export interface GradientBackgroundConfig {
  scrollResponseSpeed?: number;
  colorShiftSpeed?: number;
  waveAmplitude?: number;
  autoColorShift?: boolean;
  hueRotationSpeed?: number;
  gradientLayers?: number;
  enableWaves?: boolean;
  waveCount?: number;
}

export interface Performance10Config {
  enableWebGL?: boolean;
  fallbackToCanvas?: boolean;
  enableHardwareAcceleration?: boolean;
  maxFPS?: number;
  adaptiveQuality?: boolean;
  enableOffscreen?: boolean;
}

export interface Animation10Config extends ParticleSystemConfig, GradientBackgroundConfig {
  performance?: Performance10Config;
  enableReducedMotion?: boolean;
  enableKeyboardControls?: boolean;
  clickToRestart?: boolean;
  autoPlay?: boolean;
  cycleDuration?: number;
}

export interface Particle {
  id: string;
  originalX: number;
  originalY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  velocityX: number;
  velocityY: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  alpha: number;
  mass: number;
  isReforming: boolean;
}

export interface TextSample {
  particles: Particle[];
  element: HTMLElement;
  rect: DOMRect;
  text: string;
}

export interface ParticleForce {
  x: number;
  y: number;
  strength: number;
  radius: number;
  type: 'attract' | 'repel' | 'wind' | 'gravity';
}

export interface ParticleSystem {
  particles: Particle[];
  forces: ParticleForce[];
  textSamples: Map<HTMLElement, TextSample>;
  config: ParticleSystemConfig;
}

export interface ParticleSystemState {
  isAnimating: boolean;
  canvasWidth: number;
  canvasHeight: number;
  devicePixelRatio: number;
  cycleActive: boolean;
  cycleTimeout: NodeJS.Timeout | null;
  lastTime: number;
  particleCount: number;
  performance: {
    fps: number;
    frameTime: number;
    renderTime: number;
  };
}

export interface GradientWave {
  id: string;
  amplitude: number;
  frequency: number;
  phase: number;
  speed: number;
  color: string;
  opacity: number;
}

export interface GradientState {
  hue: number;
  saturation: number;
  lightness: number;
  waves: GradientWave[];
  scrollOffset: number;
  time: number;
  isShifting: boolean;
}

export interface TextElement {
  element: HTMLElement;
  text: string;
  dissolveDelay: number;
  reformDelay: number;
  state: 'normal' | 'dissolving' | 'dissolved' | 'reforming' | 'reformed';
}

export interface Animation10State {
  particleSystem: ParticleSystemState;
  gradient: GradientState;
  textElements: TextElement[];
  isPlaying: boolean;
  currentCycle: number;
  controls: {
    canDissolve: boolean;
    canReform: boolean;
    canCycle: boolean;
    canShiftColors: boolean;
  };
}

export interface ParticleExplosion {
  x: number;
  y: number;
  particleCount: number;
  force: number;
  color?: string;
  duration?: number;
}

export interface Animation10Ref {
  dissolveAllText: () => void;
  reformAllText: () => void;
  toggleContinuousCycle: () => void;
  shiftColors: () => void;
  updateBackgroundHue: (hue: number) => void;
  createParticleExplosion: (explosion: ParticleExplosion) => void;
  clearParticles: () => void;
  getPerformanceMetrics: () => ParticleSystemState['performance'];
  isAnimating: boolean;
  particleCount: number;
}

export interface CanvasRenderer {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  devicePixelRatio: number;
}

export interface WebGLRenderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram | null;
  buffers: {
    position: WebGLBuffer | null;
    color: WebGLBuffer | null;
    size: WebGLBuffer | null;
  };
  uniforms: {
    resolution: WebGLUniformLocation | null;
    time: WebGLUniformLocation | null;
  };
}

export interface TextToParticleOptions {
  density: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  sampleStep: number;
  alphaThreshold: number;
}

export interface ParticlePhysicsOptions {
  gravity: number;
  windForce: number;
  damping: number;
  attraction: number;
  repulsion: number;
  maxVelocity: number;
}

export interface RenderOptions {
  enableBlending: boolean;
  compositOperation: GlobalCompositeOperation;
  enableShadows: boolean;
  shadowBlur: number;
  shadowColor: string;
  enableTrails: boolean;
  trailLength: number;
}