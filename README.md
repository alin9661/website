# Animation 01: Scrambled Text Decode with Video Parallax

## Overview
This animation features text that appears scrambled with random characters, then smoothly decodes to reveal the actual content. The background uses a subtle video parallax effect that responds to scroll movement.

## Features

### Text Animation
- **Scrambling Effect**: Text initially shows random characters from a configurable character set
- **Sequential Decode**: Characters decode one by one with smooth transitions
- **Click to Restart**: Animation can be restarted by clicking anywhere on the page
- **Responsive Design**: Text scales appropriately across different screen sizes

### Video Parallax Background
- **Multiple Format Support**: Supports both MP4 and WebM video formats
- **Parallax Movement**: Video subtly shifts position based on scroll
- **Fallback Gradient**: Animated gradient background if video fails to load
- **Performance Optimized**: Uses requestAnimationFrame and throttled scroll events

## Technical Implementation

### CSS Features
- Custom properties for dynamic scroll offset
- Hardware-accelerated transforms with `will-change`
- Responsive typography using `clamp()`
- Support for reduced motion preferences
- Mobile-optimized performance

### JavaScript Features
- Class-based architecture for easy extension
- Configuration-driven behavior
- Performance optimizations with throttling
- Visibility API for resource management
- Error handling with graceful fallbacks

## Configuration Options

### Animation Settings
```json
{
  "scrambleChars": "!@#$%^&*()[]{}|;:,.<>?~`",
  "scrambleDuration": 2000,
  "decodeDelay": 100,
  "charDecodeTime": 300
}
```

### Background Settings
```json
{
  "videoSources": ["./assets/video.mp4", "./assets/video.webm"],
  "parallaxIntensity": 0.3,
  "throttleDelay": 16
}
```

## Browser Support
- Modern browsers with ES6+ support
- Graceful degradation for older browsers
- Mobile-friendly with touch optimizations
- Accessibility features for reduced motion

## Performance Considerations
- Uses CSS transforms for smooth animations
- Throttled scroll events for 60fps performance
- Video pauses when tab is not visible
- Reduced animation complexity on mobile devices

## Usage
1. Ensure video assets are placed in `./assets/` directory
2. Customize text content in `index.html`
3. Adjust animation parameters in `config.json`
4. Open `index.html` in a modern web browser

## File Structure
```
animation-01-scrambled-decode-video-parallax/
├── index.html          # Main demo page
├── animation.css       # Text animation styles
├── animation.js        # Text animation logic
├── background.css      # Video parallax styles
├── background.js       # Video parallax controller
├── config.json         # Configuration parameters
└── README.md          # This documentation
```

## Customization
- Modify character set in config for different scramble effects
- Adjust timing parameters for faster/slower animations
- Change video sources for different background themes
- Update CSS custom properties for different visual styles