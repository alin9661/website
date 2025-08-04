export { default } from './Animation03';
export type { 
  Animation03Config,
  MorphingTextConfig,
  StarfieldConfig,
  Performance03Config,
  TextPath,
  Star,
  ShootingStar,
  MorphingState,
  StarfieldState,
  Animation03Ref,
  WebGLBuffers,
  WebGLProgram,
  CharacterPathMap,
  TextMetrics,
  PathInterpolationCallback
} from './types';
export { useAnimation03 } from './hooks/useAnimation03';
export { default as StarfieldBackground } from './StarfieldBackground';
export { 
  textToPath, 
  generateTextPaths, 
  interpolatePaths, 
  measureText,
  easeInOutCubic,
  isValidPath
} from './textToPath';