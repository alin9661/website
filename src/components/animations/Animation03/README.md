# Animation03: Morphing Text with Starfield

A stunning React component that combines smooth SVG text morphing with an immersive WebGL starfield background, featuring vector-based text animations that seamlessly transform between phrases.

## Features

### Text Morphing
- **SVG Path Morphing**: Smooth transitions between text phrases using vector paths
- **Custom Font Support**: Configurable font family, size, and letter spacing
- **Phrase Cycling**: Automatic or manual navigation through text arrays
- **Easing Functions**: Customizable animation timing and easing

### Starfield Background
- **WebGL Rendering**: Hardware-accelerated particle system for optimal performance
- **Canvas Fallback**: Automatic fallback to Canvas 2D for compatibility
- **Twinkling Stars**: Dynamic brightness animation with parallax depth
- **Shooting Stars**: Occasional meteor effects for added visual interest
- **Mouse Parallax**: Interactive depth perception based on cursor movement

### Accessibility & Performance
- **Reduced Motion**: Respects `prefers-reduced-motion` settings
- **Screen Reader Support**: Hidden text content with ARIA live regions
- **Keyboard Controls**: Full keyboard navigation and control
- **Mobile Optimized**: Responsive design with touch support
- **60fps Rendering**: Optimized animation loops and RAF management

## Usage

### Basic Implementation
```tsx
import Animation03 from '@/components/animations/Animation03';

export default function MyPage() {
  return (
    <Animation03
      text={["INNOVATE", "EXPLORE", "CREATE"]}
      onAnimationComplete={() => console.log('Morphing complete!')}
    />
  );
}
```

### Advanced Configuration
```tsx
import Animation03 from '@/components/animations/Animation03';
import type { Animation03Config } from '@/components/animations/Animation03';

const config: Animation03Config = {
  // Text Morphing Settings
  morphDuration: 2000,
  autoPlay: true,
  cycleInterval: 3000,
  fontSize: 120,
  fontFamily: 'Arial Black, sans-serif',
  letterSpacing: 20,
  
  // Starfield Settings
  starCount: 800,
  starLayers: 3,
  useWebGL: true,
  enableShootingStars: true,
  mouseParallax: true,
  
  // Performance Settings
  performance: {
    maxFPS: 60,
    adaptiveQuality: true,
    enableHardwareAcceleration: true
  }
};

export default function MyPage() {
  return (
    <Animation03
      text="AMAZING TEXT"
      config={config}
      className="my-custom-class"
      isVisible={true}
      enableReducedMotion={false}
      onAnimationComplete={() => {
        // Handle animation completion
      }}
    />
  );
}
```

### Using the Hook Directly
```tsx
import { useAnimation03 } from '@/components/animations/Animation03';

export default function CustomComponent() {
  const {
    morphingState,
    currentPath,
    nextPhrase,
    previousPhrase,
    resetAnimation
  } = useAnimation03({
    phrases: ["HELLO", "WORLD"],
    config: { morphDuration: 1500 },
    isVisible: true,
    enableReducedMotion: false
  });

  return (
    <div>
      <button onClick={nextPhrase}>Next</button>
      <button onClick={previousPhrase}>Previous</button>
      <button onClick={resetAnimation}>Reset</button>
    </div>
  );
}
```

## Configuration Options

### MorphingTextConfig
- `morphDuration` (number): Duration of morphing animation in milliseconds
- `autoPlay` (boolean): Auto-start the animation cycle
- `cycleInterval` (number): Time between automatic phrase changes
- `easing` (string): CSS easing function for animations
- `fontSize` (number): Base font size for text rendering
- `fontFamily` (string): Font family for text paths
- `letterSpacing` (number): Space between characters
- `clickToRestart` (boolean): Enable click-to-restart functionality
- `keyboardControls` (boolean): Enable keyboard navigation

### StarfieldConfig
- `starCount` (number): Number of stars to render
- `starLayers` (number): Depth layers for parallax effect
- `starSizes` (number[]): Array of possible star sizes
- `colors` (string[]): Array of star colors
- `twinkleSpeed` (number): Speed of twinkling animation
- `driftSpeed` (number): Speed of star movement
- `useWebGL` (boolean): Enable WebGL rendering
- `enableShootingStars` (boolean): Show shooting star effects
- `shootingStarInterval` (number): Time between shooting stars
- `mouseParallax` (boolean): Enable mouse parallax interaction
- `nebulaEnabled` (boolean): Show nebula background effects
- `nebulaColors` (string[]): Nebula color array
- `nebulaRotationSpeed` (number): Nebula rotation speed

## Keyboard Controls

When `keyboardControls` is enabled:
- **Space**: Play/Pause animation
- **Arrow Left**: Previous phrase
- **Arrow Right**: Next phrase
- **R**: Reset animation

## Browser Support

- **Modern Browsers**: Full WebGL support with all features
- **Legacy Browsers**: Automatic fallback to Canvas 2D
- **Mobile Devices**: Optimized rendering with touch support
- **Screen Readers**: Full accessibility support

## Performance Notes

- Uses `requestAnimationFrame` for smooth 60fps rendering
- WebGL shaders handle star rendering efficiently
- Automatic canvas fallback for older devices
- Memory management for particle systems
- Debounced user interactions prevent spam

## File Structure

```
Animation03/
├── Animation03.tsx              # Main component
├── Animation03.module.css       # Component styles
├── StarfieldBackground.tsx      # Starfield component
├── StarfieldBackground.module.css # Starfield styles
├── textToPath.ts               # SVG path generation utilities
├── types.ts                    # TypeScript definitions
├── hooks/
│   └── useAnimation03.ts       # Animation logic hook
├── index.ts                    # Public exports
└── README.md                   # This file
```

## Dependencies

- **React 19**: Core framework with hooks
- **Framer Motion**: SVG animation library
- **TypeScript**: Type safety and development experience

## Examples

### Simple Text Array
```tsx
<Animation03 text={["CODE", "DESIGN", "BUILD"]} />
```

### Single Text with Custom Config
```tsx
<Animation03 
  text="PORTFOLIO"
  config={{
    morphDuration: 1500,
    starCount: 400,
    fontSize: 150
  }}
/>
```

### Accessibility First
```tsx
<Animation03 
  text={["ACCESSIBLE", "INCLUSIVE", "DESIGN"]}
  enableReducedMotion={userPrefersReducedMotion}
  config={{ clickToRestart: true, keyboardControls: true }}
/>
```

This component provides a complete solution for morphing text animations with immersive backgrounds, suitable for hero sections, landing pages, and interactive portfolios.