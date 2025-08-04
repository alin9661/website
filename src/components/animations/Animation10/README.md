# Animation 10: Particle Dissolve with Dynamic Gradient

A sophisticated React component that creates a particle system where text dissolves into particles and reforms, set against a dynamic color-shifting gradient background.

## Features

### 🎨 Particle System
- **Text-to-Particle Conversion**: Samples text elements and converts them into particle data points
- **Realistic Physics**: Gravity, wind forces, and particle interactions
- **Dissolution & Reformation**: Smooth transitions between text and particle states
- **Advanced Physics**: Wind fields, gravity wells, flocking behavior, and collisions

### 🌈 Dynamic Gradient Background
- **Scroll-Responsive**: Background colors shift based on scroll position
- **Auto Color Cycling**: Automatic hue rotation for dynamic effects
- **Layered Gradients**: Multiple gradient layers with wave animations
- **Performance Optimized**: Efficient rendering with CSS transforms

### ⚡ Performance Optimization
- **Adaptive Quality**: Automatically adjusts quality based on device performance
- **Particle Culling**: Removes off-screen and distant particles
- **Level of Detail**: Reduces particle detail at distance
- **60fps Target**: Optimized for smooth 60fps animation
- **Memory Management**: Efficient particle lifecycle management

### ♿ Accessibility
- **Reduced Motion Support**: Respects `prefers-reduced-motion` setting
- **Keyboard Controls**: Full keyboard interaction support
- **Screen Reader Friendly**: Proper ARIA labels and descriptions
- **High Contrast Mode**: Supports high contrast preferences

## Usage

```tsx
import Animation10 from '@/components/animations/Animation10';

// Basic usage
<Animation10 
  text={["TRANSFORM", "CREATE", "INNOVATE"]}
/>

// Advanced configuration
<Animation10 
  text="PARTICLE PHYSICS"
  config={{
    particleDensity: 500,
    dissolveSpeed: 2.0,
    reformSpeed: 1.5,
    gravityStrength: 0.2,
    windForce: 0.1,
    autoColorShift: true,
    enableWaves: true,
    performance: {
      enableWebGL: true,
      adaptiveQuality: true,
      maxFPS: 60
    }
  }}
  onAnimationComplete={() => console.log('Animation complete')}
/>
```

## Configuration Options

### Particle System Config
```typescript
interface ParticleSystemConfig {
  particleDensity?: number;      // 100-1000, default: 300
  dissolveSpeed?: number;        // 0.5-3.0, default: 1.5
  reformSpeed?: number;          // 0.5-3.0, default: 1.2
  particleLifetime?: number;     // milliseconds, default: 8000
  gravityStrength?: number;      // 0-1, default: 0.1
  windForce?: number;           // 0-1, default: 0.05
  colorVariation?: number;      // 0-1, default: 0.3
  maxParticles?: number;        // default: 5000
}
```

### Gradient Background Config
```typescript
interface GradientBackgroundConfig {
  scrollResponseSpeed?: number;  // 0-1, default: 0.3
  colorShiftSpeed?: number;     // 0-0.1, default: 0.02
  waveAmplitude?: number;       // 0-1, default: 0.5
  autoColorShift?: boolean;     // default: true
  hueRotationSpeed?: number;    // 0-5, default: 1
  gradientLayers?: number;      // 1-5, default: 3
  enableWaves?: boolean;        // default: true
  waveCount?: number;          // 1-5, default: 3
}
```

### Performance Config
```typescript
interface Performance10Config {
  enableWebGL?: boolean;              // default: false
  fallbackToCanvas?: boolean;         // default: true
  enableHardwareAcceleration?: boolean; // default: true
  maxFPS?: number;                   // default: 60
  adaptiveQuality?: boolean;         // default: true
  enableOffscreen?: boolean;         // default: false
}
```

## Keyboard Controls

| Key | Action |
|-----|--------|
| `D` | Dissolve all text |
| `R` | Reform all text |
| `C` | Toggle continuous cycle |
| `S` | Shift colors |
| `Escape` | Clear all particles |

## Interactive Controls

### Control Buttons
- **Dissolve All**: Converts all text to particles
- **Reform All**: Reforms particles back to text
- **Continuous Cycle**: Toggles automatic dissolve/reform cycle
- **Shift Colors**: Randomly shifts gradient colors

### Sliders
- **Background Hue**: Adjusts the primary hue of the gradient (0-360°)
- **Particle Density**: Controls the number of particles per text element (100-1000)

## Performance Features

### Adaptive Quality
The component automatically adjusts quality based on device performance:
- **High Performance**: Full particle count, shadows, trails enabled
- **Medium Performance**: Reduced particles, basic effects
- **Low Performance**: Minimal particles, effects disabled

### Quality Presets
```typescript
// Apply performance preset
animation10Ref.current?.applyQualityPreset('high');

// Available presets: 'low', 'medium', 'high', 'ultra'
```

### Performance Monitoring
Real-time performance metrics displayed in development:
- **FPS**: Current frames per second
- **Particles**: Active particle count
- **Render Time**: Milliseconds per frame

## Browser Support

- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **WebGL Support**: Optional, falls back to Canvas 2D
- **Mobile Devices**: Optimized for mobile performance
- **Reduced Motion**: Respects accessibility preferences

## Technical Implementation

### Architecture
```
Animation10/
├── Animation10.tsx              # Main component
├── DynamicGradientBackground.tsx # Gradient background
├── hooks/
│   ├── useParticleSystem.ts     # Core particle physics
│   ├── useAdvancedPhysics.ts    # Advanced physics effects
│   └── usePerformanceOptimization.ts # Performance tuning
├── Animation10.module.css       # Component styles
├── DynamicGradientBackground.module.css # Background styles
├── types.ts                     # TypeScript interfaces
├── index.ts                     # Module exports
└── README.md                    # Documentation
```

### Key Technologies
- **React 18**: Hooks, refs, and modern patterns
- **Framer Motion**: Smooth animations and transitions
- **Canvas API**: High-performance particle rendering
- **CSS Modules**: Scoped styling with CSS variables
- **TypeScript**: Full type safety and IntelliSense

### Physics Engine
- **Particle Sampling**: Converts text to particle coordinates using Canvas
- **Force Simulation**: Gravity, wind, attraction, and repulsion forces
- **Collision Detection**: Particle-to-particle elastic collisions
- **Boundary Forces**: Keeps particles within viewport bounds
- **Flocking Behavior**: Optional boid-like particle movement

## Customization Examples

### Explosive Particle Effect
```tsx
<Animation10 
  config={{
    dissolveSpeed: 3.0,
    gravityStrength: 0.3,
    windForce: 0.2,
    particleLifetime: 5000
  }}
/>
```

### Gentle Floating Effect
```tsx
<Animation10 
  config={{
    dissolveSpeed: 0.8,
    gravityStrength: 0.05,
    windForce: 0.15,
    particleLifetime: 12000
  }}
/>
```

### Performance Optimized
```tsx
<Animation10 
  config={{
    particleDensity: 200,
    maxParticles: 2000,
    performance: {
      adaptiveQuality: true,
      maxFPS: 30
    }
  }}
/>
```

## Troubleshooting

### Performance Issues
1. Reduce `particleDensity` (try 200-300)
2. Lower `maxParticles` (try 2000-3000)
3. Enable `adaptiveQuality`
4. Disable advanced effects like trails and shadows

### Visual Issues
1. Check browser WebGL support
2. Verify CSS custom properties support
3. Test with different device pixel ratios

### Accessibility Issues
1. Ensure `enableReducedMotion` respects user preferences
2. Test keyboard navigation
3. Verify screen reader compatibility

## License

This component is part of the personal website project and follows the same license terms.