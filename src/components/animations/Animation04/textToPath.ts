import { TextPathData, StrokePathSegment, FontMetrics } from './types';

// Simple font path data for basic characters
// In a real implementation, you'd use a font library like opentype.js
const FONT_PATHS: Record<string, string> = {
  'A': 'M 50 150 L 100 50 L 150 150 M 75 100 L 125 100',
  'B': 'M 50 50 L 50 150 L 120 150 Q 140 150 140 130 Q 140 110 120 110 L 50 110 M 50 110 L 130 110 Q 150 110 150 80 Q 150 50 130 50 L 50 50',
  'C': 'M 150 80 Q 150 50 120 50 L 80 50 Q 50 50 50 80 L 50 120 Q 50 150 80 150 L 120 150 Q 150 150 150 120',
  'D': 'M 50 50 L 50 150 L 120 150 Q 150 150 150 100 Q 150 50 120 50 L 50 50',
  'E': 'M 50 50 L 50 150 L 150 150 M 50 100 L 130 100 M 50 50 L 150 50',
  'F': 'M 50 50 L 50 150 M 50 100 L 130 100 M 50 50 L 150 50',
  'G': 'M 150 80 Q 150 50 120 50 L 80 50 Q 50 50 50 80 L 50 120 Q 50 150 80 150 L 120 150 Q 150 150 150 120 L 150 100 L 120 100',
  'H': 'M 50 50 L 50 150 M 150 50 L 150 150 M 50 100 L 150 100',
  'I': 'M 75 50 L 125 50 M 100 50 L 100 150 M 75 150 L 125 150',
  'J': 'M 150 50 L 150 120 Q 150 150 120 150 L 80 150 Q 50 150 50 120',
  'K': 'M 50 50 L 50 150 M 50 100 L 150 50 M 50 100 L 150 150',
  'L': 'M 50 50 L 50 150 L 150 150',
  'M': 'M 50 150 L 50 50 L 100 100 L 150 50 L 150 150',
  'N': 'M 50 150 L 50 50 L 150 150 L 150 50',
  'O': 'M 80 50 Q 50 50 50 100 Q 50 150 80 150 L 120 150 Q 150 150 150 100 Q 150 50 120 50 L 80 50',
  'P': 'M 50 50 L 50 150 M 50 50 L 120 50 Q 150 50 150 80 Q 150 110 120 110 L 50 110',
  'Q': 'M 80 50 Q 50 50 50 100 Q 50 150 80 150 L 120 150 Q 150 150 150 100 Q 150 50 120 50 L 80 50 M 130 130 L 160 160',
  'R': 'M 50 50 L 50 150 M 50 50 L 120 50 Q 150 50 150 80 Q 150 110 120 110 L 50 110 M 120 110 L 150 150',
  'S': 'M 150 80 Q 150 50 120 50 L 80 50 Q 50 50 50 80 Q 50 110 80 110 L 120 110 Q 150 110 150 140 Q 150 150 120 150 L 80 150 Q 50 150 50 120',
  'T': 'M 50 50 L 150 50 M 100 50 L 100 150',
  'U': 'M 50 50 L 50 120 Q 50 150 80 150 L 120 150 Q 150 150 150 120 L 150 50',
  'V': 'M 50 50 L 100 150 L 150 50',
  'W': 'M 50 50 L 75 150 L 100 100 L 125 150 L 150 50',
  'X': 'M 50 50 L 150 150 M 150 50 L 50 150',
  'Y': 'M 50 50 L 100 100 L 150 50 M 100 100 L 100 150',
  'Z': 'M 50 50 L 150 50 L 50 150 L 150 150',
  ' ': '', // Space character has no path
  '!': 'M 100 50 L 100 120 M 100 140 L 100 150',
  '.': 'M 100 140 L 100 150',
  ',': 'M 100 140 L 100 150 L 95 155',
  '?': 'M 80 50 Q 50 50 50 80 Q 50 100 100 100 L 100 120 M 100 140 L 100 150',
  ':': 'M 100 80 L 100 90 M 100 110 L 100 120',
  ';': 'M 100 80 L 100 90 M 100 110 L 100 120 L 95 125'
};

// Letter spacing and width information
const CHARACTER_METRICS: Record<string, { width: number; leftBearing: number }> = {
  'A': { width: 120, leftBearing: 0 },
  'B': { width: 120, leftBearing: 0 },
  'C': { width: 120, leftBearing: 0 },
  'D': { width: 120, leftBearing: 0 },
  'E': { width: 120, leftBearing: 0 },
  'F': { width: 120, leftBearing: 0 },
  'G': { width: 120, leftBearing: 0 },
  'H': { width: 120, leftBearing: 0 },
  'I': { width: 80, leftBearing: 0 },
  'J': { width: 120, leftBearing: 0 },
  'K': { width: 120, leftBearing: 0 },
  'L': { width: 120, leftBearing: 0 },
  'M': { width: 140, leftBearing: 0 },
  'N': { width: 120, leftBearing: 0 },
  'O': { width: 120, leftBearing: 0 },
  'P': { width: 120, leftBearing: 0 },
  'Q': { width: 140, leftBearing: 0 },
  'R': { width: 120, leftBearing: 0 },
  'S': { width: 120, leftBearing: 0 },
  'T': { width: 120, leftBearing: 0 },
  'U': { width: 120, leftBearing: 0 },
  'V': { width: 120, leftBearing: 0 },
  'W': { width: 140, leftBearing: 0 },
  'X': { width: 120, leftBearing: 0 },
  'Y': { width: 120, leftBearing: 0 },
  'Z': { width: 120, leftBearing: 0 },
  ' ': { width: 60, leftBearing: 0 },
  '!': { width: 60, leftBearing: 0 },
  '.': { width: 60, leftBearing: 0 },
  ',': { width: 60, leftBearing: 0 },
  '?': { width: 120, leftBearing: 0 },
  ':': { width: 60, leftBearing: 0 },
  ';': { width: 60, leftBearing: 0 }
};

export function splitPathIntoSegments(pathData: string, maxSegmentLength: number = 100): string[] {
  if (!pathData.trim()) return [];
  
  const segments: string[] = [];
  const commands = pathData.match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/gi) || [];
  
  let currentSegment = '';
  let currentLength = 0;
  
  for (const command of commands) {
    const estimatedLength = command.length * 2; // Rough estimate
    
    if (currentLength + estimatedLength > maxSegmentLength && currentSegment) {
      segments.push(currentSegment.trim());
      currentSegment = command;
      currentLength = estimatedLength;
    } else {
      currentSegment += ' ' + command;
      currentLength += estimatedLength;
    }
  }
  
  if (currentSegment.trim()) {
    segments.push(currentSegment.trim());
  }
  
  return segments;
}

export function calculatePathLength(pathData: string): number {
  // Create a temporary SVG element to calculate path length
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  
  svg.style.position = 'absolute';
  svg.style.visibility = 'hidden';
  svg.style.top = '-9999px';
  
  path.setAttribute('d', pathData);
  svg.appendChild(path);
  document.body.appendChild(svg);
  
  const length = path.getTotalLength();
  
  document.body.removeChild(svg);
  
  return length;
}

export function transformPath(pathData: string, scaleX: number, scaleY: number, translateX: number, translateY: number): string {
  return pathData.replace(/([ML])\s*([\d.-]+)\s*([\d.-]+)/g, (match, command, x, y) => {
    const newX = parseFloat(x) * scaleX + translateX;
    const newY = parseFloat(y) * scaleY + translateY;
    return `${command} ${newX.toFixed(2)} ${newY.toFixed(2)}`;
  }).replace(/([HV])\s*([\d.-]+)/g, (match, command, value) => {
    const newValue = command === 'H' 
      ? parseFloat(value) * scaleX + translateX
      : parseFloat(value) * scaleY + translateY;
    return `${command} ${newValue.toFixed(2)}`;
  }).replace(/([CSQ])\s*([\d.-]+)\s*([\d.-]+)\s*([\d.-]+)\s*([\d.-]+)(?:\s*([\d.-]+)\s*([\d.-]+))?/g, 
    (match, command, x1, y1, x2, y2, x3?, y3?) => {
      const newX1 = parseFloat(x1) * scaleX + translateX;
      const newY1 = parseFloat(y1) * scaleY + translateY;
      const newX2 = parseFloat(x2) * scaleX + translateX;
      const newY2 = parseFloat(y2) * scaleY + translateY;
      
      if (x3 && y3) {
        const newX3 = parseFloat(x3) * scaleX + translateX;
        const newY3 = parseFloat(y3) * scaleY + translateY;
        return `${command} ${newX1.toFixed(2)} ${newY1.toFixed(2)} ${newX2.toFixed(2)} ${newY2.toFixed(2)} ${newX3.toFixed(2)} ${newY3.toFixed(2)}`;
      } else {
        return `${command} ${newX1.toFixed(2)} ${newY1.toFixed(2)} ${newX2.toFixed(2)} ${newY2.toFixed(2)}`;
      }
    });
}

export function convertTextToPath(
  text: string,
  fontMetrics: FontMetrics,
  containerWidth: number,
  containerHeight: number
): TextPathData[] {
  const characters = text.toUpperCase().split('');
  const result: TextPathData[] = [];
  
  // Calculate total width for centering
  let totalWidth = 0;
  for (const char of characters) {
    const metrics = CHARACTER_METRICS[char] || CHARACTER_METRICS['A'];
    totalWidth += metrics.width * (fontMetrics.fontSize / 100) + fontMetrics.letterSpacing;
  }
  
  // Starting position for centering
  let currentX = (containerWidth - totalWidth) / 2;
  const baseY = containerHeight / 2 + fontMetrics.fontSize / 4;
  
  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];
    const pathData = FONT_PATHS[char] || '';
    const metrics = CHARACTER_METRICS[char] || CHARACTER_METRICS['A'];
    
    if (pathData) {
      // Scale and position the path
      const scale = fontMetrics.fontSize / 100;
      const transformedPath = transformPath(pathData, scale, scale, currentX, baseY - fontMetrics.fontSize);
      
      // Split path into segments for animation
      const pathSegments = splitPathIntoSegments(transformedPath, 150);
      
      const strokeSegments: StrokePathSegment[] = pathSegments.map((segment, segmentIndex) => ({
        id: `${char}-${i}-${segmentIndex}`,
        pathData: segment,
        length: calculatePathLength(segment),
        startDelay: 0, // Will be calculated later
        duration: 1000, // Will be calculated later
        isComplete: false
      }));
      
      result.push({
        character: char,
        pathSegments: strokeSegments,
        boundingBox: {
          x: currentX,
          y: baseY - fontMetrics.fontSize,
          width: metrics.width * scale,
          height: fontMetrics.fontSize
        }
      });
    } else if (char === ' ') {
      // Handle space character
      result.push({
        character: char,
        pathSegments: [],
        boundingBox: {
          x: currentX,
          y: baseY - fontMetrics.fontSize,
          width: metrics.width * (fontMetrics.fontSize / 100),
          height: fontMetrics.fontSize
        }
      });
    }
    
    // Move to next character position
    const charWidth = metrics.width * (fontMetrics.fontSize / 100);
    currentX += charWidth + fontMetrics.letterSpacing;
  }
  
  return result;
}