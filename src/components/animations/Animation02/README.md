# Animation 02: 3D Flip with Layered Illustration

## Overview
Animation 02 is a 3D flip text animation component with a layered SVG illustration background. It features hardware-accelerated 3D transforms, parallax effects, and responsive design optimizations.

## Features

### 3D Flip Text Animation
- **Card-flip style**: Words flip on Y-axis like rotating cards
- **Staggered timing**: Each text element animates with configurable delays
- **Dynamic text pairs**: Front and back text that swap during animations
- **Interactive controls**: Click to flip, keyboard navigation
- **Cycling animation**: Automatic cycling through flip sequences

### Layered SVG Background
- **Multi-layer parallax**: 4 layers with different movement speeds
- **Mouse parallax**: Interactive movement based on mouse position
- **Scroll parallax**: Background responds to page scroll
- **Floating animations**: Shapes animate with floating effects
- **Performance optimized**: Hardware acceleration and efficient transforms

### Accessibility & Performance
- **Reduced motion support**: Respects `prefers-reduced-motion`
- **Keyboard navigation**: Arrow keys and spacebar controls
- **Screen reader friendly**: Proper ARIA labels and roles
- **Mobile optimized**: Simplified animations on mobile devices
- **High contrast support**: Adapts to high contrast preferences

## File Structure

```
src/components/animations/Animation02/
├── Animation02.tsx                    # Main component
├── Animation02.module.css             # Main styles with 3D transforms
├── LayeredSVGBackground.tsx           # Background component
├── LayeredSVGBackground.module.css    # Background styles
├── hooks/useAnimation02.ts            # Animation logic hook
├── types.ts                          # TypeScript definitions
└── index.ts                          # Exports
```

## Configuration

### Text Configuration
```typescript
interface FlipTextConfig {
  flipDuration?: number;      // Duration of flip animation (800ms)
  staggerDelay?: number;      // Delay between elements (300ms)
  autoStart?: boolean;        // Auto-start animation (true)
  clickToRestart?: boolean;   // Allow restart on click (true)
  cycleInterval?: number;     // Auto-cycle interval (4000ms)
  easing?: string;           // CSS easing function
  perspectiveDistance?: number; // 3D perspective (1000px)
}
```

### Background Configuration
```typescript
interface LayeredBackgroundConfig {
  parallaxIntensity?: number;  // Parallax strength (0.3)
  mouseParallax?: boolean;     // Enable mouse parallax (true)
  scrollParallax?: boolean;    // Enable scroll parallax (true)
  layerSpeeds?: {             // Layer movement speeds
    background: number;        // Slowest layer (0.2)
    midground: number;         // Medium speed (0.5)
    foreground: number;        // Faster layer (0.8)
    accents: number;          // Fastest layer (1.2)
  };
}
```

## Usage

### Basic Usage
```tsx
import Animation02 from '@/components/animations/Animation02';

<Animation02 
  text={["CREATIVE", "DEVELOPER", "PORTFOLIO", "SHOWCASE"]}
  isVisible={true}
/>
```

### Advanced Configuration
```tsx
<Animation02 
  text={["HELLO", "WORLD", "REACT", "NEXT.JS"]}
  config={{
    flipDuration: 1000,
    staggerDelay: 200,
    cycleInterval: 5000,
    parallaxIntensity: 0.5,
    mouseParallax: true
  }}
  className="custom-animation"
  onAnimationComplete={() => console.log('Animation completed')}
  enableReducedMotion={false}
/>
```

## Technical Implementation

### 3D Transform Architecture
- Uses CSS `transform-style: preserve-3d` for true 3D space
- Hardware acceleration with `will-change` and `translateZ(0)`
- Dynamic perspective origin based on element position
- Backface visibility hidden for smooth flipping

### Performance Optimizations
- **RAF-based animation loops**: Smooth 60fps animations
- **Event throttling**: Optimized mouse and scroll listeners
- **GPU acceleration**: CSS transforms for hardware acceleration
- **Conditional complexity**: Reduced animations on mobile
- **Memory management**: Proper cleanup of timeouts and listeners

### State Management
- React hooks for animation state
- Centralized configuration management  
- Proper cleanup on unmount
- Visibility API integration for performance

## Browser Support
- **Modern browsers**: Full 3D transform support
- **Mobile devices**: Optimized experience
- **Older browsers**: Graceful degradation
- **Reduced motion**: Alternative animations

## Performance Metrics
- **60fps animations**: Smooth hardware-accelerated transforms
- **Low memory usage**: Efficient state management
- **Fast initialization**: Quick component mounting
- **Responsive design**: Adapts to all screen sizes

## Keyboard Controls
- **Spacebar**: Restart animation
- **Arrow Right**: Next cycle
- **Arrow Left**: Previous cycle
- **Enter**: Restart (when focused)

## Customization

### CSS Custom Properties
```css
.container {
  --flip-duration: 0.8s;
  --flip-delay-base: 0.3s;
  --perspective-distance: 1000px;
  --text-color-primary: #2c3e50;
  --text-color-secondary: #3498db;
}
```

### Responsive Breakpoints
- **Desktop**: Full 3D effects and animations
- **Tablet (768px)**: Reduced perspective and faster animations
- **Mobile (480px)**: Simplified animations, hidden background layers

### Theme Support
- **Dark mode**: Automatic color adjustments
- **High contrast**: Enhanced visibility
- **Custom colors**: Configurable via CSS variables

## Integration with Animation System

### Component Props
Follows the standard `AnimationComponentProps` interface:
- `text`: string | string[] - Text content to animate
- `className`: string - Additional CSS classes
- `config`: Animation02Config - Configuration object
- `onAnimationComplete`: () => void - Completion callback
- `isVisible`: boolean - Visibility trigger
- `enableReducedMotion`: boolean - Accessibility setting

### Export Structure
```typescript
export { default as Animation02 } from './Animation02';
export { LayeredSVGBackground } from './LayeredSVGBackground';
export { useAnimation02 } from './hooks/useAnimation02';
export type { Animation02Config, TextPair, FlipTextState };
```

This implementation provides a robust, accessible, and performant 3D flip animation that integrates seamlessly with the existing animation system architecture.