export { default } from './Animation04';
export { default as Animation04 } from './Animation04';
export { default as WaveCanvasBackground } from './WaveCanvasBackground';
export { useAnimation04 } from './hooks/useAnimation04';
export { convertTextToPath, splitPathIntoSegments, calculatePathLength, transformPath } from './textToPath';
export type {
  Animation04Config,
  Animation04State,
  TextPathData,
  StrokePathSegment,
  WaveLayer,
  WaveCanvasProps,
  SVGStrokeProps,
  FontMetrics,
  PathPoint,
  FontGlyph,
  EasingFunction,
  AnimationTimeline
} from './types';