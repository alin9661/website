# Animation 05: Neon Glow with Isometric Cityscape

## Overview
This animation features text with a pulsing neon glow effect that cycles through different colors, combined with a 3D isometric cityscape background where buildings move at different rates and depths to create a cyberpunk aesthetic.

## Features

### Neon Glow Text Animation
- **Color Cycling**: Automatically cycles through 5 vibrant neon colors
- **Pulse Effect**: Smooth intensity pulsing with configurable speed
- **Random Flicker**: Subtle random flickering for authentic neon feel
- **Interactive Restart**: Click anywhere to restart the animation
- **Responsive Glow**: Adjusts glow intensity based on screen size

### Isometric Cityscape Background
- **3D Building Array**: 8 buildings with isometric 3D transforms
- **Depth Layers**: Buildings organized in 3 depth layers for parallax
- **Floating Animation**: Each building floats independently
- **Color Shifting**: Dynamic hue rotation with individual building offsets
- **Mouse Parallax**: Subtle mouse-based parallax movement
- **Scroll Response**: Buildings react to page scroll

## Technical Implementation

### CSS Features
- Advanced text-shadow with multiple glow layers
- Isometric 3D transforms using `rotateX()` and `rotateY()`
- Hardware-accelerated animations with `will-change`
- Custom properties for dynamic color updates
- Responsive design with `clamp()` typography
- Reduced motion support

### JavaScript Features
- Class-based architecture with configuration system
- Performance-optimized animation loops using `requestAnimationFrame`
- Throttled scroll and resize handlers
- Visibility API integration for battery optimization
- Color space conversion utilities (HSL/Hex)
- Memory leak prevention with proper cleanup

## Configuration Options

### Animation Settings
```json
{
  "glowColors": ["#00ffff", "#ff006f", "#ffff00", "#00ff00", "#ff4500"],
  "pulseSpeed": 2000,
  "flickerChance": 0.05,
  "intensityRange": [0.8, 1.4],
  "colorChangeInterval": 8000
}
```

### Background Settings
```json
{
  "buildingCount": 8,
  "parallaxIntensity": 0.3,
  "buildingMovementSpeed": 0.5,
  "colorShiftSpeed": 0.002,
  "depthLayers": 3
}
```

## Browser Support
- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+

## Performance Features
- RequestAnimationFrame for smooth 60fps animations
- Throttled event handlers (scroll, resize)
- Automatic pause when tab becomes hidden
- Mobile-optimized reduced complexity
- Memory efficient with proper cleanup methods

## Accessibility Features
- Respects `prefers-reduced-motion` setting
- High contrast mode support
- Keyboard navigation friendly
- Screen reader compatible semantic markup
- Focus indicators for interactive elements

## Usage

### Basic Setup
1. Include all CSS and JavaScript files
2. Ensure proper HTML structure with required classes
3. Initialize animations on DOM ready

### Customization
```javascript
// Custom configuration
const neonAnimation = new NeonGlowAnimation({
    glowColors: ['#ff0000', '#00ff00', '#0000ff'],
    pulseSpeed: 1500,
    flickerChance: 0.1
});

const cityscape = new IsometricCityscape({
    parallaxIntensity: 0.5,
    buildingMovementSpeed: 0.8
});
```

### Methods
```javascript
// Control animation
neonAnimation.startAnimation();
neonAnimation.pauseAnimation();
neonAnimation.restartAnimation();

// Get performance metrics
const metrics = cityscape.getPerformanceMetrics();

// Cleanup when done
neonAnimation.destroy();
cityscape.destroy();
```

## File Structure
```
animation-05-neon-glow-isometric/
├── index.html          # Demo page with semantic HTML
├── animation.css       # Neon glow text styles
├── animation.js        # Neon glow animation controller
├── background.css      # Isometric cityscape styles
├── background.js       # Cityscape animation logic
├── config.json         # Configuration parameters
└── README.md          # This documentation
```

## Customization Examples

### Different Color Schemes
```css
:root {
    --neon-primary: #ff006f;    /* Hot pink */
    --neon-secondary: #00ffff;  /* Cyan */
    --neon-accent: #ffff00;     /* Yellow */
}
```

### Building Layout Modifications
```css
.building-1 {
    width: 120px;
    height: 300px;
    left: 5%;
}
```

### Animation Speed Adjustments
```javascript
{
    "pulseSpeed": 1000,        // Faster pulse
    "colorChangeInterval": 4000, // Quicker color changes
    "buildingMovementSpeed": 1.0 // Faster building animation
}
```

## Mobile Optimizations
- Reduced glow spread for better performance
- Simplified building animations
- Disabled mouse parallax on touch devices
- Optimized transform calculations
- Automatic quality reduction below 768px viewport

## Development Notes
- Uses modern ES6+ JavaScript features
- Follows established animation template patterns
- Maintains consistent code style with other animations
- Includes comprehensive error handling
- Performance monitoring and optimization built-in
