# Animation 08: Slide Up with Water Ripple

A React component that combines viewport-triggered slide-up animations with interactive canvas-based water ripples.

## Features

- **Slide-Up Animation**: Text elements animate into view when they enter the viewport using Intersection Observer
- **Water Ripple Background**: Interactive canvas background with mouse/touch ripple effects
- **Staggered Animations**: Multiple elements animate with configurable delays
- **Performance Optimized**: Throttled events, reduced motion support, mobile optimizations
- **Responsive Design**: Adaptive settings for different screen sizes
- **Accessibility**: Support for reduced motion preferences and keyboard navigation

## Usage

```tsx
import Animation08 from '@/components/animations/Animation08';

function MyComponent() {
  return (
    <Animation08
      config={{
        threshold: 0.3,
        staggerDelay: 150,
        autoStart: true,
        background: {
          maxRipples: 20,
          autoRipples: true,
          colorIntensity: 0.4
        }
      }}
      content={{
        title: "EMERGE",
        subtitle: "FROM THE DEPTHS"
      }}
      onAnimationStart={(element) => console.log('Animation started', element)}
      onAnimationComplete={() => console.log('Animation completed')}
    />
  );
}
```

## Configuration

### Slide-Up Animation Config
- `threshold`: Intersection Observer threshold (default: 0.3)
- `rootMargin`: Observer root margin (default: '0px 0px -100px 0px')
- `staggerDelay`: Delay between staggered animations in ms (default: 150)
- `animationDuration`: Duration of slide animation in ms (default: 800)
- `slideDistance`: Distance to slide from (default: '60px')
- `autoStart`: Auto-start animations (default: true)
- `observeOnce`: Only animate once (default: true)

### Water Ripple Config
- `maxRipples`: Maximum concurrent ripples (default: 20)
- `rippleSpeed`: Speed of ripple expansion (default: 0.25)
- `autoRipples`: Enable automatic ripples (default: true)
- `autoRippleInterval`: Interval for auto ripples in ms (default: 3000)
- `colorIntensity`: Ripple color intensity (default: 0.4)

### Performance Config
- `reduceMotionSupport`: Respect user's motion preferences (default: true)
- `mobileOptimizations`: Enable mobile performance optimizations (default: true)
- `throttleMouseEvents`: Mouse event throttle in ms (default: 16)

## Components

### Animation08
Main component that renders the slide-up text content with water ripple background.

### WaterRippleBackground
Canvas-based water ripple effect component that can be used independently.

### useAnimation08 Hook
Custom hook that manages the slide-up animation logic and Intersection Observer.

## Browser Support

- Chrome 58+
- Firefox 55+
- Safari 12+
- Edge 79+

## Technologies Used

- React 18+ with hooks
- TypeScript
- CSS Modules
- Intersection Observer API
- Canvas API
- RequestAnimationFrame
- CSS Custom Properties

## Performance Considerations

- Uses Intersection Observer for efficient viewport detection
- Throttled mouse/touch events to prevent excessive renders
- Canvas-based ripples with optimized rendering
- Automatic cleanup of ripples and event listeners
- Reduced motion support for accessibility
- Mobile-specific optimizations for touch devices