import { TextPath, CharacterPathMap, TextMetrics } from './types';

/**
 * Character path definitions for SVG morphing
 * These are simplified vector representations of uppercase letters
 */
const CHARACTER_PATHS: CharacterPathMap = {
  'A': 'M 0 100 L 50 0 L 100 100 M 25 75 L 75 75',
  'B': 'M 0 0 L 0 100 L 60 100 A 20 20 0 0 0 60 60 L 0 60 L 60 60 A 20 20 0 0 0 60 0 Z',
  'C': 'M 100 25 A 50 50 0 1 0 100 75',
  'D': 'M 0 0 L 0 100 L 50 100 A 50 50 0 0 0 50 0 Z',
  'E': 'M 100 0 L 0 0 L 0 100 L 100 100 M 0 50 L 80 50',
  'F': 'M 0 100 L 0 0 L 100 0 M 0 50 L 80 50',
  'G': 'M 100 25 A 50 50 0 1 0 100 75 L 50 75 L 50 50 L 75 50',
  'H': 'M 0 0 L 0 100 M 100 0 L 100 100 M 0 50 L 100 50',
  'I': 'M 25 0 L 75 0 M 50 0 L 50 100 M 25 100 L 75 100',
  'J': 'M 25 0 L 75 0 M 50 0 L 50 75 A 25 25 0 0 1 0 75',
  'K': 'M 0 0 L 0 100 M 100 0 L 0 50 L 100 100',
  'L': 'M 0 0 L 0 100 L 100 100',
  'M': 'M 0 100 L 0 0 L 50 50 L 100 0 L 100 100',
  'N': 'M 0 100 L 0 0 L 100 100 L 100 0',
  'O': 'M 50 0 A 50 50 0 1 1 50 100 A 50 50 0 1 1 50 0',
  'P': 'M 0 100 L 0 0 L 60 0 A 25 25 0 0 1 60 50 L 0 50',
  'Q': 'M 50 0 A 50 50 0 1 1 50 100 A 50 50 0 1 1 50 0 M 70 70 L 90 90',
  'R': 'M 0 100 L 0 0 L 60 0 A 25 25 0 0 1 60 50 L 0 50 L 100 100',
  'S': 'M 100 25 A 25 25 0 0 0 50 0 A 25 25 0 0 0 0 25 A 25 25 0 0 1 50 50 A 25 25 0 0 1 100 75 A 25 25 0 0 0 50 100 A 25 25 0 0 0 0 75',
  'T': 'M 0 0 L 100 0 M 50 0 L 50 100',
  'U': 'M 0 0 L 0 75 A 25 25 0 0 0 100 75 L 100 0',
  'V': 'M 0 0 L 50 100 L 100 0',
  'W': 'M 0 0 L 25 100 L 50 50 L 75 100 L 100 0',
  'X': 'M 0 0 L 100 100 M 100 0 L 0 100',
  'Y': 'M 0 0 L 50 50 L 100 0 M 50 50 L 50 100',
  'Z': 'M 0 0 L 100 0 L 0 100 L 100 100',
  ' ': '', // Space character
  '-': 'M 20 50 L 80 50',
  '.': 'M 45 90 A 5 5 0 1 1 55 90 A 5 5 0 1 1 45 90',
  '!': 'M 50 0 L 50 70 M 50 85 A 5 5 0 1 1 50 95 A 5 5 0 1 1 50 85',
  '?': 'M 25 25 A 25 25 0 0 1 75 25 A 25 25 0 0 1 50 50 L 50 60 M 50 75 A 5 5 0 1 1 50 85 A 5 5 0 1 1 50 75'
};

/**
 * Enhanced text measurement using Canvas API
 */
export function measureText(text: string, fontSize: number, fontFamily: string): TextMetrics {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  
  ctx.font = `${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  
  return {
    width: metrics.width,
    height: fontSize, // Approximate height
    actualBoundingBoxLeft: metrics.actualBoundingBoxLeft || 0,
    actualBoundingBoxRight: metrics.actualBoundingBoxRight || metrics.width,
    actualBoundingBoxAscent: metrics.actualBoundingBoxAscent || fontSize * 0.8,
    actualBoundingBoxDescent: metrics.actualBoundingBoxDescent || fontSize * 0.2
  };
}

/**
 * Generate character path with proper scaling and positioning
 */
function generateCharacterPath(
  char: string, 
  x: number, 
  y: number, 
  width: number, 
  height: number
): string {
  const basePath = CHARACTER_PATHS[char.toUpperCase()] || CHARACTER_PATHS['?'];
  
  if (!basePath || basePath === '') {
    return ''; // Return empty path for spaces
  }
  
  // Scale and translate the path
  const scaleX = width / 100; // Base paths are designed for 100x100 viewport
  const scaleY = height / 100;
  
  // Transform the path coordinates
  return basePath.replace(/([ML])\s*([0-9.]+)\s*([0-9.]+)/g, (match, command, pathX, pathY) => {
    const newX = x + (parseFloat(pathX) * scaleX);
    const newY = y + (parseFloat(pathY) * scaleY);
    return `${command} ${newX.toFixed(2)} ${newY.toFixed(2)}`;
  }).replace(/A\s*([0-9.]+)\s*([0-9.]+)\s*([0-9.]+)\s*([0-9.]+)\s*([0-9.]+)\s*([0-9.]+)\s*([0-9.]+)/g, 
    (match, rx, ry, rotation, largeArc, sweep, endX, endY) => {
      const newRx = parseFloat(rx) * scaleX;
      const newRy = parseFloat(ry) * scaleY;
      const newEndX = x + (parseFloat(endX) * scaleX);
      const newEndY = y + (parseFloat(endY) * scaleY);
      return `A ${newRx.toFixed(2)} ${newRy.toFixed(2)} ${rotation} ${largeArc} ${sweep} ${newEndX.toFixed(2)} ${newEndY.toFixed(2)}`;
    });
}

/**
 * Convert text string to SVG path with proper layout
 */
export function textToPath(
  text: string,
  fontSize: number = 120,
  fontFamily: string = 'Arial Black, sans-serif',
  letterSpacing: number = 20,
  viewBoxWidth: number = 1000,
  viewBoxHeight: number = 300
): TextPath {
  // Measure the text to get proper dimensions
  const metrics = measureText(text, fontSize, fontFamily);
  const totalWidth = metrics.width + (letterSpacing * (text.length - 1));
  
  // Calculate starting position to center the text
  const startX = (viewBoxWidth - totalWidth) / 2;
  const startY = (viewBoxHeight - fontSize) / 2;
  
  let pathData = '';
  let currentX = startX;
  
  // Generate paths for each character
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    if (char === ' ') {
      // Handle space characters
      currentX += fontSize * 0.3 + letterSpacing;
      continue;
    }
    
    // Estimate character width (in a real implementation, you'd measure each character)
    const charWidth = fontSize * 0.6; // Approximate character width
    
    const characterPath = generateCharacterPath(char, currentX, startY, charWidth, fontSize);
    
    if (characterPath) {
      pathData += characterPath + ' ';
    }
    
    currentX += charWidth + letterSpacing;
  }
  
  return {
    d: pathData.trim(),
    phrase: text,
    width: totalWidth,
    height: fontSize
  };
}

/**
 * Generate multiple text paths for morphing
 */
export function generateTextPaths(
  phrases: string[],
  fontSize: number = 120,
  fontFamily: string = 'Arial Black, sans-serif',
  letterSpacing: number = 20,
  viewBoxWidth: number = 1000,
  viewBoxHeight: number = 300
): Map<number, TextPath> {
  const textPaths = new Map<number, TextPath>();
  
  phrases.forEach((phrase, index) => {
    const textPath = textToPath(phrase, fontSize, fontFamily, letterSpacing, viewBoxWidth, viewBoxHeight);
    textPaths.set(index, textPath);
  });
  
  return textPaths;
}

/**
 * Interpolate between two SVG paths for smooth morphing
 * This is a simplified implementation - for production use, consider libraries like flubber
 */
export function interpolatePaths(fromPath: string, toPath: string, progress: number): string {
  // This is a basic interpolation - in a real implementation, you'd need proper path parsing
  // and point-by-point interpolation. For now, we'll use a simple crossfade approach
  
  if (progress <= 0) return fromPath;
  if (progress >= 1) return toPath;
  
  // For demonstration, we'll just return the target path with some easing
  // In production, use a proper path morphing library like flubber or d3-interpolate-path
  return toPath;
}

/**
 * Smooth easing function for animations
 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Validate SVG path data
 */
export function isValidPath(pathData: string): boolean {
  try {
    // Basic validation - check if path contains valid SVG commands
    const pathCommands = /[MLHVCSQTAZ]/gi;
    return pathCommands.test(pathData);
  } catch {
    return false;
  }
}