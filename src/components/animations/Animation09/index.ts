// Animation 09: 3D Parallax with Comic Panels - Barrel Exports

export { default as Animation09 } from './Animation09';
export { default as ComicPanelBackground } from './ComicPanelBackground';
export { useAnimation09 } from './hooks/useAnimation09';

// Export types
export type {
  Text3DConfig,
  ComicPanelConfig,
  PerformanceConfig,
  InteractiveConfig,
  ResponsiveSettings,
  ResponsiveConfig,
  Animation09Config,
  Text3DState,
  ComicPanelData,
  ComicPanelState,
  TextElement3D,
  Text3DProps,
  ComicPanelBackgroundProps,
  PanelNavigatorProps,
  Animation09Props,
  UseText3DParallax,
  UseComicPanels,
  MouseEventHandler,
  ScrollEventHandler,
  ResizeEventHandler,
  VisibilityChangeHandler,
  PanelNavigationHandler,
  CharacterType,
  SpeechBubblePosition,
  EffectType,
  TextVariant,
  AnimationDirection,
  DeviceType,
  Animation09Ref
} from './types';

// Export default configurations and data
export {
  defaultText3DConfig,
  defaultComicPanelConfig,
  defaultPanels
} from './types';

// Re-export default component as named export for consistency
import Animation09 from './Animation09';
export default Animation09;