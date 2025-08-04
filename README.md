# Animation 07: Bouncing Characters with Mountains

## Overview
This animation features individual letters that bounce in subtle stochastic patterns, creating a playful, organic text animation. The background showcases layered SVG mountains with drifting translucent fog layers, creating a serene natural atmosphere where typography dances with nature.

## Features

### Bouncing Characters Animation
- **Stochastic Timing**: Each character bounces with randomized delays and patterns
- **Multiple Bounce Types**: 5 different bounce animations with varying heights and rotations
- **Interactive Characters**: Click individual letters for special bounce effects
- **Ripple Effect**: Clicking creates cascading bounces to nearby characters
- **Hover Enhancement**: Characters speed up animation on mouse hover

### Mountain Background
- **Layered SVG Mountains**: 3 depth layers with parallax movement
- **Drifting Fog**: Translucent fog ellipses that drift across the scene
- **Scroll Parallax**: Mountains move at different speeds based on scroll
- **Color Shifting**: Subtle hue rotation across mountain layers
- **Weather Effects**: Optional rain, snow, and mist effects

## Key Animations

### Character Bounce Patterns
1. **bounce-1**: Standard bounce with slight rotation and scaling
2. **bounce-2**: Higher amplitude with reverse rotation  
3. **bounce-3**: Quick, subtle bounce with minimal rotation
4. **bounce-4**: Complex multi-stage bounce with scaling
5. **bounce-5**: Slow, dramatic bounce with extended hang time

### Mountain Movements
- **Float Animation**: Gentle vertical floating motion
- **Parallax Scrolling**: Depth-based horizontal movement
- **Color Cycling**: Automated hue rotation over time
- **Fog Drift**: Horizontal fog movement with opacity changes

## Technical Implementation

### CSS Features
- Individual character `<span>` elements with unique animations
- Stochastic delay calculation using CSS custom properties
- Hardware-accelerated transforms for smooth performance
- SVG-based mountain landscape with CSS animations
- Responsive design with mobile optimizations
- Reduced motion accessibility support

### JavaScript Features
- Dynamic character splitting and state management
- Stochastic delay calculation and bounce type assignment
- Interactive click handlers with ripple effects
- Performance-optimized scroll and resize handling
- Weather effect system with SVG manipulation
- Time-of-day color scheme switching

## Browser Support
- **Chrome**: 50+
- **Firefox**: 45+ 
- **Safari**: 10+
- **Edge**: 79+

## Performance Features
- RequestAnimationFrame for smooth 60fps animations
- Throttled scroll handlers (16ms) and resize (250ms)
- Automatic animation pause when tab is hidden
- Mobile-specific performance optimizations
- Efficient DOM management for character elements

## Interactive Features
- **Character Clicking**: Individual letter interaction with special effects
- **Ripple Effects**: Click-triggered cascading animations
- **Wave Effects**: Programmatic wave animations across all characters
- **Word Highlighting**: Highlight entire words with golden glow
- **Keyboard Navigation**: Full keyboard accessibility support

## Usage

### Basic Setup
```javascript
const bouncingAnimation = new BouncingCharactersAnimation();
const mountainBackground = new MountainBackground();

bouncingAnimation.init();
mountainBackground.init();
```

### Advanced Configuration
```javascript
// Custom bouncing behavior
const bouncingAnimation = new BouncingCharactersAnimation({
    stochasticVariation: 0.8,
    bounceTypes: ['bounce-1', 'bounce-3', 'bounce-5'],
    clickBounceEnabled: true,
    hoverEffects: true
});

// Custom mountain settings
const mountainBackground = new MountainBackground({
    parallaxIntensity: 0.5,
    fogOpacity: 0.8,
    colorShiftEnabled: true
});
```

### Interactive Methods
```javascript
// Character animations
bouncingAnimation.shuffleBounceTypes();
bouncingAnimation.setGlobalBounceSpeed(0.5);
bouncingAnimation.highlightWord(2);
bouncingAnimation.createWaveEffect('center-out');

// Mountain effects
mountainBackground.setTimeOfDay('sunset');
mountainBackground.addWeatherEffect('rain');
mountainBackground.addInteractiveMountains();
```

## Customization Examples

### Different Bounce Intensities
```css
:root {
    --bounce-height: -30px;  /* Higher bounces */
    --bounce-duration: 1.5s;  /* Faster bouncing */
}
```

### Mountain Color Schemes
```javascript
mountainBackground.setTimeOfDay('night');
// Options: 'dawn', 'day', 'sunset', 'night'
```

### Custom Character Effects
```javascript
// Create custom wave patterns
bouncingAnimation.createWaveEffect('right-to-left');
bouncingAnimation.createWaveEffect('center-out');
```

## File Structure
```
animation-07-bouncing-chars-mountains/
├── index.html          # Demo with split characters
├── animation.css       # Bouncing character styles
├── animation.js        # Character animation controller
├── background.css      # SVG mountain and fog styles  
├── background.js       # Mountain background controller
├── config.json         # Configuration parameters
└── README.md          # This documentation
```

## Accessibility Features
- Respects `prefers-reduced-motion` with static fallback
- Full keyboard navigation support with tab indices
- High contrast mode compatibility
- Screen reader friendly semantic markup
- Focus indicators for interactive elements
- ARIA labels for character interactions

## Mobile Optimizations
- Reduced bounce heights for better mobile performance
- Simplified mountain animations on smaller screens
- Touch-optimized interaction areas
- Responsive typography scaling
- Bandwidth-conscious SVG optimizations

## Development Notes
- Uses modern CSS custom properties for dynamic values
- Implements efficient DOM manipulation for character management
- Follows established animation framework patterns
- Includes comprehensive error handling and cleanup
- Performance monitoring built-in for optimization
- Modular design allows for easy feature extension
