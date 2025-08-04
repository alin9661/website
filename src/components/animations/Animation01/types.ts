export interface ScrambleConfig {
  scrambleChars?: string;
  scrambleDuration?: number;
  decodeDelay?: number;
  charDecodeTime?: number;
  autoStart?: boolean;
  clickToRestart?: boolean;
}

export interface VideoParallaxConfig {
  videoSources?: string[];
  parallaxIntensity?: number;
  fallbackGradient?: {
    colors: string[];
    direction?: string;
  };
  mobileOptimizations?: boolean;
}

export interface Animation01Config extends ScrambleConfig, VideoParallaxConfig {
  // Combined configuration for the full animation
}

export interface CharacterState {
  char: string;
  originalChar: string;
  isScrambling: boolean;
  isDecoded: boolean;
}

export interface Animation01Ref {
  startAnimation: () => void;
  stopAnimation: () => void;
  resetAnimation: () => void;
  isAnimating: boolean;
}