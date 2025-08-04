// Animation 09: 3D Parallax with Comic Panels Types

export interface Text3DConfig {
  depthLayers?: number;
  parallaxIntensity?: number;
  rotationEnabled?: boolean;
  shadowOffset?: number;
  mouseFollowEnabled?: boolean;
  scrollParallaxEnabled?: boolean;
  autoRotation?: boolean;
  autoRotationSpeed?: number;
  textPerspective?: number;
  depthDistance?: number;
}

export interface ComicPanelConfig {
  scrollSpeed?: number;
  panelSpacing?: number;
  autoProgress?: boolean;
  autoProgressSpeed?: number;
  loopAnimation?: boolean;
  transitionDuration?: number;
  totalPanels?: number;
  enableSpeechBubbles?: boolean;
  enableCharacterAnimations?: boolean;
  enablePanelEffects?: boolean;
}

export interface PerformanceConfig {
  throttleMouseEvents?: number;
  throttleScrollEvents?: number;
  throttleResizeEvents?: number;
  enableGPUAcceleration?: boolean;
  reduceMotionSupport?: boolean;
  mobileOptimizations?: boolean;
  enableVisibilityOptimization?: boolean;
}

export interface InteractiveConfig {
  mouseTracking?: boolean;
  touchSupport?: boolean;
  panelNavigation?: boolean;
  clickToNavigate?: boolean;
  hoverEffects?: boolean;
  keyboardNavigation?: boolean;
}

export interface ResponsiveSettings {
  depthDistance?: number;
  parallaxIntensity?: number;
  shadowOffset?: number;
  textPerspective?: number;
  panelSpacing?: number;
  enableRotation?: boolean;
}

export interface ResponsiveConfig {
  mobile?: ResponsiveSettings;
  tablet?: ResponsiveSettings;
  desktop?: ResponsiveSettings;
  ultrawide?: ResponsiveSettings;
}

export interface Animation09Config extends Text3DConfig {
  background?: ComicPanelConfig;
  performance?: PerformanceConfig;
  interactive?: InteractiveConfig;
  responsive?: ResponsiveConfig;
}

// Animation State Interfaces
export interface Text3DState {
  isInitialized: boolean;
  mouseX: number;
  mouseY: number;
  scrollY: number;
  windowWidth: number;
  windowHeight: number;
  isAnimating: boolean;
  animationFrame: number | null;
  lastMouseTime: number;
  rotationX: number;
  rotationY: number;
  currentPanel: number;
}

export interface ComicPanelData {
  id: number;
  title: string;
  speechText: string;
  characterType: 'hero' | 'villain' | 'sidekick' | 'mentor' | 'team';
  speechBubblePosition: 'top' | 'bottom' | 'left' | 'right' | 'center';
  effectType: 'burst' | 'lightning' | 'speed-lines' | 'sparkle' | 'celebration';
  backgroundColor: string;
  isActive: boolean;
}

export interface ComicPanelState {
  currentPanel: number;
  totalPanels: number;
  isAnimating: boolean;
  animationFrame: number | null;
  autoProgressTimer: NodeJS.Timeout | null;
  scrollY: number;
  lastScrollTime: number;
  panels: ComicPanelData[];
  stripOffset: number;
}

export interface TextElement3D {
  element: HTMLElement;
  foreground: HTMLElement | null;
  shadow: HTMLElement | null;
  background: HTMLElement | null;
  container: HTMLElement;
  depth: number;
  isVisible: boolean;
}

// Component Props Interfaces
export interface Text3DProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  variant?: 'large' | 'medium' | 'small';
  enableInteraction?: boolean;
  'data-testid'?: string;
}

export interface ComicPanelBackgroundProps {
  config?: ComicPanelConfig;
  className?: string;
  panels?: ComicPanelData[];
  onPanelChange?: (panelNumber: number) => void;
  onNavigateToPanel?: (panelNumber: number) => void;
  'data-testid'?: string;
}

export interface PanelNavigatorProps {
  currentPanel: number;
  totalPanels: number;
  onNavigate: (panelNumber: number) => void;
  className?: string;
  'data-testid'?: string;
}

export interface Animation09Props {
  config?: Animation09Config;
  className?: string;
  content?: {
    title?: string;
    subtitle?: string;
    sections?: Array<{
      title: string;
      texts: string[];
    }>;
    features?: string[];
    theme?: string;
  };
  panels?: ComicPanelData[];
  onAnimationStart?: (element: HTMLElement) => void;
  onAnimationComplete?: () => void;
  onPanelChange?: (panelNumber: number) => void;
  'data-testid'?: string;
}

// Hook Return Types
export interface UseText3DParallax {
  startAnimation: () => void;
  pauseAnimation: () => void;
  resetAllTransforms: () => void;
  setParallaxIntensity: (intensity: number) => void;
  toggleAutoRotation: () => void;
  createGlobalWaveEffect: (direction?: 'left-to-right' | 'right-to-left' | 'center-out') => void;
  navigateToPanel: (panelNumber: number) => void;
  getPerformanceMetrics: () => {
    textContainers: number;
    mousePosition: { x: number; y: number };
    scrollPosition: number;
    rotationEnabled: boolean;
    parallaxIntensity: number;
    isAnimating: boolean;
  };
  state: Text3DState;
}

export interface UseComicPanels {
  navigateToPanel: (panelNumber: number) => void;
  startAutoProgress: () => void;
  stopAutoProgress: () => void;
  resetAutoProgress: () => void;
  playFullStory: () => void;
  triggerPanelEffects: (panelNumber: number) => void;
  updatePanelContent: (panelNumber: number, content: Partial<ComicPanelData>) => void;
  getPerformanceMetrics: () => {
    currentPanel: number;
    totalPanels: number;
    isAnimating: boolean;
    autoProgressActive: boolean;
    scrollPosition: number;
    lastScrollTime: number;
  };
  state: ComicPanelState;
}

// Event Handler Types
export type MouseEventHandler = (event: MouseEvent) => void;
export type ScrollEventHandler = () => void;
export type ResizeEventHandler = () => void;
export type VisibilityChangeHandler = () => void;
export type PanelNavigationHandler = (event: CustomEvent) => void;

// Utility Types
export type CharacterType = 'hero' | 'villain' | 'sidekick' | 'mentor' | 'team';
export type SpeechBubblePosition = 'top' | 'bottom' | 'left' | 'right' | 'center';
export type EffectType = 'burst' | 'lightning' | 'speed-lines' | 'sparkle' | 'celebration';
export type TextVariant = 'large' | 'medium' | 'small';
export type AnimationDirection = 'left-to-right' | 'right-to-left' | 'center-out';
export type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'ultrawide';

// Ref Types
export interface Animation09Ref {
  startAnimation: () => void;
  pauseAnimation: () => void;
  resetAnimation: () => void;
  navigateToPanel: (panelNumber: number) => void;
  createWaveEffect: (direction?: AnimationDirection) => void;
  setParallaxIntensity: (intensity: number) => void;
  toggleAutoRotation: () => void;
  isAnimating: boolean;
  currentPanel: number;
  getMetrics: () => {
    text3D: ReturnType<UseText3DParallax['getPerformanceMetrics']>;
    comicPanels: ReturnType<UseComicPanels['getPerformanceMetrics']>;
  };
}

// Default Configurations
export const defaultText3DConfig: Required<Text3DConfig> = {
  depthLayers: 3,
  parallaxIntensity: 0.4,
  rotationEnabled: true,
  shadowOffset: 8,
  mouseFollowEnabled: true,
  scrollParallaxEnabled: true,
  autoRotation: false,
  autoRotationSpeed: 0.02,
  textPerspective: 1000,
  depthDistance: 50
};

export const defaultComicPanelConfig: Required<ComicPanelConfig> = {
  scrollSpeed: 0.5,
  panelSpacing: 100,
  autoProgress: false,
  autoProgressSpeed: 5000,
  loopAnimation: true,
  transitionDuration: 800,
  totalPanels: 5,
  enableSpeechBubbles: true,
  enableCharacterAnimations: true,
  enablePanelEffects: true
};

export const defaultPanels: ComicPanelData[] = [
  {
    id: 1,
    title: 'Origin',
    speechText: 'In the beginning...',
    characterType: 'hero',
    speechBubblePosition: 'top',
    effectType: 'burst',
    backgroundColor: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    isActive: true
  },
  {
    id: 2,
    title: 'Challenge',
    speechText: 'A new challenge appears!',
    characterType: 'villain',
    speechBubblePosition: 'right',
    effectType: 'lightning',
    backgroundColor: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    isActive: false
  },
  {
    id: 3,
    title: 'Journey',
    speechText: 'The journey begins...',
    characterType: 'sidekick',
    speechBubblePosition: 'left',
    effectType: 'speed-lines',
    backgroundColor: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    isActive: false
  },
  {
    id: 4,
    title: 'Discovery',
    speechText: 'Discovery awaits!',
    characterType: 'mentor',
    speechBubblePosition: 'center',
    effectType: 'sparkle',
    backgroundColor: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
    isActive: false
  },
  {
    id: 5,
    title: 'Resolution',
    speechText: 'Victory is ours!',
    characterType: 'team',
    speechBubblePosition: 'bottom',
    effectType: 'celebration',
    backgroundColor: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
    isActive: false
  }
];