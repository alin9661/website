# Animation 07: Bouncing Characters with Mountains

A React component featuring individual character physics with stochastic bouncing animation against an SVG mountain landscape with fog effects.

## Features

### Bouncing Characters Animation
- **Individual Character Physics**: Each character has independent bounce timing and patterns
- **Stochastic Timing**: Random delays create natural, organic movement
- **Multiple Bounce Types**: 5 different bounce patterns with varying speeds and heights
- **Interactive Elements**: Click and hover effects on individual characters
- **Ripple Effects**: Clicking a character triggers ripple effects on nearby characters
- **Wave Effects**: Directional wave animations (left-to-right, right-to-left, center-out)
- **Word Highlighting**: Ability to highlight entire words with sequential character animations

### Mountain Background
- **SVG Mountain Layers**: 3 layers of mountains with parallax scrolling
- **Fog Effects**: 2 layers of animated fog with drift animations
- **Dynamic Time of Day**: Support for dawn, day, sunset, and night modes
- **Weather Effects**: Rain, snow, and mist weather animations
- **Interactive Mountains**: Optional click interactions with ripple effects
- **Color Shifting**: Dynamic color variations for natural atmospheric effects

### Performance & Accessibility
- **Reduced Motion Support**: Respects `prefers-reduced-motion` setting
- **Mobile Optimizations**: Simplified animations on mobile devices
- **Visibility Optimization**: Pauses animations when page is hidden
- **Keyboard Navigation**: Full keyboard accessibility with focus indicators
- **High Contrast Support**: Adjusts colors for high contrast mode
- **Responsive Design**: Adapts to different screen sizes

## Usage

### Basic Usage

```tsx
import Animation07 from '@/components/animations/Animation07';

function MyComponent() {
  return (
    <Animation07 
      text="MOUNTAIN POETRY"
      subtitle="Where Letters Dance with Nature"
    />
  );
}
```

### Advanced Configuration

```tsx
import Animation07, { Animation07Config } from '@/components/animations/Animation07';

const config: Animation07Config = {
  // Character animation settings
  bounceTypes: ['bounce-1', 'bounce-2', 'bounce-3', 'bounce-4', 'bounce-5'],
  stochasticVariation: 0.5,
  clickBounceEnabled: true,
  hoverEffects: true,
  autoStart: true,
  bounceDuration: '2s',
  bounceHeight: '-20px',
  rippleEffect: true,
  
  // Mountain background settings
  parallaxIntensity: 0.3,
  fogOpacity: 1.0,
  mountainLayers: 3,
  fogLayers: 2,
  colorShiftEnabled: true,
  interactiveMountains: true,
  
  // Performance settings
  scrollThrottle: 16,
  resizeThrottle: 250,
  reduceMotionSupport: true,
  mobileOptimizations: true,
  visibilityOptimization: true
};

function MyComponent() {
  return (
    <Animation07 
      text={['MOUNTAIN', 'POETRY']}
      subtitle="Where Letters Dance with Nature"
      config={config}
    />
  );
}
```

### Using Ref for Control

```tsx
import { useRef } from 'react';
import Animation07, { Animation07Ref } from '@/components/animations/Animation07';

function MyComponent() {
  const animationRef = useRef<Animation07Ref>(null);
  
  const handleStartAnimation = () => {
    animationRef.current?.startAnimation();
  };
  
  const handleWaveEffect = () => {
    animationRef.current?.createWaveEffect('center-out');
  };
  
  const handleTimeOfDay = () => {
    animationRef.current?.setTimeOfDay('sunset');
  };
  
  return (
    <div>
      <Animation07 
        ref={animationRef}
        text="MOUNTAIN POETRY"
        subtitle="Where Letters Dance with Nature"
      />
      
      <div>
        <button onClick={handleStartAnimation}>Start Animation</button>
        <button onClick={handleWaveEffect}>Wave Effect</button>
        <button onClick={handleTimeOfDay}>Sunset Mode</button>
      </div>
    </div>
  );
}
```

## Component Structure

```
Animation07/
├── Animation07.tsx              # Main component
├── Animation07.module.css       # Main component styles
├── MountainBackground.tsx       # SVG mountain background component
├── MountainBackground.module.css # Mountain background styles
├── hooks/
│   └── useAnimation07.ts        # Custom hook for animation logic
├── types.ts                     # TypeScript type definitions
├── index.ts                     # Clean exports
└── README.md                    # Documentation
```

## Configuration Options

### BouncingCharactersConfig

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `bounceTypes` | `string[]` | `['bounce-1', ...]` | Array of CSS bounce class names |
| `stochasticVariation` | `number` | `0.5` | Random delay variation amount |
| `clickBounceEnabled` | `boolean` | `true` | Enable click interactions |
| `hoverEffects` | `boolean` | `true` | Enable hover effects |
| `autoStart` | `boolean` | `true` | Start animation automatically |
| `bounceDuration` | `string` | `'2s'` | Base bounce animation duration |
| `bounceHeight` | `string` | `'-20px'` | Bounce height |
| `rippleEffect` | `boolean` | `true` | Enable ripple effects |
| `waveEffects` | `string[]` | `[...]` | Available wave directions |
| `wordHighlight` | `boolean` | `true` | Enable word highlighting |

### MountainBackgroundConfig

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `parallaxIntensity` | `number` | `0.3` | Parallax scroll intensity |
| `fogOpacity` | `number` | `1.0` | Base fog opacity |
| `mountainLayers` | `number` | `3` | Number of mountain layers |
| `fogLayers` | `number` | `2` | Number of fog layers |
| `colorShiftEnabled` | `boolean` | `true` | Enable color shifting |
| `weatherEffects` | `string[]` | `[...]` | Available weather effects |
| `timeOfDayModes` | `string[]` | `[...]` | Available time of day modes |
| `interactiveMountains` | `boolean` | `true` | Enable mountain interactions |

## Methods (via ref)

| Method | Parameters | Description |
|--------|------------|-------------|
| `startAnimation` | `()` | Start the bouncing animation |
| `pauseAnimation` | `()` | Pause the animation |
| `shuffleBounceTypes` | `()` | Randomize bounce patterns |
| `setGlobalBounceSpeed` | `(multiplier: number)` | Adjust global animation speed |
| `highlightWord` | `(wordIndex: number)` | Highlight a specific word |
| `createWaveEffect` | `(direction?)` | Create wave animation |
| `setTimeOfDay` | `(timeOfDay)` | Change time of day |
| `addWeatherEffect` | `(weather)` | Add weather effect |
| `removeWeatherEffects` | `()` | Remove all weather effects |
| `getPerformanceMetrics` | `()` | Get performance information |

## Browser Support

- **Chrome**: 50+
- **Firefox**: 45+
- **Safari**: 10+
- **Edge**: 79+

## Performance Considerations

- Uses `will-change` CSS property for optimal performance
- Throttled scroll and resize handlers
- Automatic animation pausing when page is hidden
- Simplified animations on mobile devices
- Respects `prefers-reduced-motion` setting

## Accessibility Features

- Full keyboard navigation support
- Focus indicators for interactive elements
- ARIA labels for screen readers
- High contrast mode support
- Reduced motion compliance
- Semantic HTML structure

## Technologies Used

- **React 19** with TypeScript
- **Framer Motion** for smooth animations
- **CSS Modules** for scoped styling
- **SVG** for scalable mountain graphics
- **CSS Custom Properties** for dynamic theming