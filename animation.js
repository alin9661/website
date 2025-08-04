// Animation 05: Neon Glow Text Animation

class NeonGlowAnimation {
    constructor(config = {}) {
        this.config = {
            glowColors: ['#00ffff', '#ff006f', '#ffff00', '#00ff00', '#ff4500'],
            pulseSpeed: 2000,
            flickerChance: 0.05,
            intensityRange: [0.8, 1.4],
            colorChangeInterval: 8000,
            glowSpread: [5, 10, 20, 40, 80],
            ...config
        };
        
        this.elements = {
            neonText: null,
            neonSubtitle: null
        };
        
        this.state = {
            currentColorIndex: 0,
            isAnimating: false,
            pulseDirection: 1,
            flickerTimeout: null
        };
        
        this.boundMethods = {
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            handleResize: this.handleResize.bind(this),
            cyclePulse: this.cyclePulse.bind(this),
            randomFlicker: this.randomFlicker.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupEventListeners();
        this.startAnimation();
        console.log('Neon Glow Animation initialized');
    }

    findElements() {
        this.elements.neonText = document.querySelector('.neon-text');
        this.elements.neonSubtitle = document.querySelector('.neon-subtitle');
        
        if (!this.elements.neonText) {
            console.warn('Neon text element not found');
            return false;
        }
        
        return true;
    }

    setupEventListeners() {
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Resize handler
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Click to restart animation
        if (this.elements.neonText) {
            this.elements.neonText.addEventListener('click', () => {
                this.restartAnimation();
            });
        }
        
        // Reduced motion detection
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
            } else {
                this.startAnimation();
            }
        });
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        
        this.state.isAnimating = true;
        this.updateGlowColors();
        this.startColorCycling();
        this.startRandomFlicker();
        
        // Start main pulse cycle
        this.pulseInterval = setInterval(this.boundMethods.cyclePulse, 100);
    }

    pauseAnimation() {
        this.state.isAnimating = false;
        
        if (this.pulseInterval) {
            clearInterval(this.pulseInterval);
            this.pulseInterval = null;
        }
        
        if (this.colorInterval) {
            clearInterval(this.colorInterval);
            this.colorInterval = null;
        }
        
        if (this.state.flickerTimeout) {
            clearTimeout(this.state.flickerTimeout);
            this.state.flickerTimeout = null;
        }
    }

    restartAnimation() {
        this.pauseAnimation();
        this.state.currentColorIndex = 0;
        
        // Reset styles
        if (this.elements.neonText) {
            this.elements.neonText.style.filter = '';
            this.elements.neonText.style.textShadow = '';
        }
        
        setTimeout(() => {
            this.startAnimation();
        }, 200);
    }

    cyclePulse() {
        if (!this.state.isAnimating) return;
        
        const time = Date.now() / this.config.pulseSpeed;
        const intensity = 
            this.config.intensityRange[0] + 
            (Math.sin(time * Math.PI * 2) + 1) / 2 * 
            (this.config.intensityRange[1] - this.config.intensityRange[0]);
        
        this.updateGlowIntensity(intensity);
    }

    updateGlowIntensity(intensity) {
        const currentColor = this.config.glowColors[this.state.currentColorIndex];
        const spreadMultiplier = intensity;
        
        const textShadow = this.config.glowSpread
            .map(spread => `0 0 ${spread * spreadMultiplier}px ${currentColor}`)
            .join(', ');
        
        if (this.elements.neonText) {
            this.elements.neonText.style.textShadow = textShadow;
            this.elements.neonText.style.filter = `brightness(${intensity}) saturate(${1 + (intensity - 1) * 0.5})`;
        }
        
        if (this.elements.neonSubtitle) {
            const subtitleShadow = this.config.glowSpread
                .slice(0, 3)
                .map(spread => `0 0 ${spread * spreadMultiplier * 0.6}px ${currentColor}`)
                .join(', ');
            
            this.elements.neonSubtitle.style.textShadow = subtitleShadow;
            this.elements.neonSubtitle.style.filter = `brightness(${intensity * 0.9})`;
        }
    }

    startColorCycling() {
        this.colorInterval = setInterval(() => {
            if (!this.state.isAnimating) return;
            
            this.state.currentColorIndex = 
                (this.state.currentColorIndex + 1) % this.config.glowColors.length;
            
            this.updateGlowColors();
        }, this.config.colorChangeInterval);
    }

    updateGlowColors() {
        const currentColor = this.config.glowColors[this.state.currentColorIndex];
        
        // Update CSS custom properties for smooth color transitions
        document.documentElement.style.setProperty('--neon-primary', currentColor);
        
        // Create complementary color for secondary glow
        const hsl = this.hexToHsl(currentColor);
        const complementaryHue = (hsl.h + 180) % 360;
        const complementaryColor = this.hslToHex(complementaryHue, hsl.s, hsl.l);
        
        document.documentElement.style.setProperty('--neon-secondary', complementaryColor);
    }

    startRandomFlicker() {
        if (!this.state.isAnimating) return;
        
        const scheduleNextFlicker = () => {
            const delay = Math.random() * 3000 + 1000; // 1-4 seconds
            
            this.state.flickerTimeout = setTimeout(() => {
                if (Math.random() < this.config.flickerChance) {
                    this.performFlicker();
                }
                scheduleNextFlicker();
            }, delay);
        };
        
        scheduleNextFlicker();
    }

    performFlicker() {
        if (!this.elements.neonText) return;
        
        const originalOpacity = this.elements.neonText.style.opacity || '1';
        
        // Quick flicker sequence
        const flickerSequence = [0.3, 1, 0.7, 1, 0.5, 1];
        let index = 0;
        
        const flickerStep = () => {
            if (index < flickerSequence.length) {
                this.elements.neonText.style.opacity = flickerSequence[index];
                index++;
                setTimeout(flickerStep, 50);
            } else {
                this.elements.neonText.style.opacity = originalOpacity;
            }
        };
        
        flickerStep();
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    handleResize() {
        // Throttled resize handler
        clearTimeout(this.resizeTimeout);
        this.resizeTimeout = setTimeout(() => {
            this.updateResponsiveSettings();
        }, 250);
    }

    updateResponsiveSettings() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            this.config.glowSpread = this.config.glowSpread.map(s => s * 0.7);
            this.config.flickerChance *= 0.5;
        } else {
            this.config.glowSpread = [5, 10, 20, 40, 80];
            this.config.flickerChance = 0.05;
        }
    }

    // Utility functions
    hexToHsl(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        
        return { h: h * 360, s: s * 100, l: l * 100 };
    }

    hslToHex(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;
        
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        
        const r = Math.round(hue2rgb(p, q, h + 1/3) * 255);
        const g = Math.round(hue2rgb(p, q, h) * 255);
        const b = Math.round(hue2rgb(p, q, h - 1/3) * 255);
        
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        
        // Clear timeouts
        if (this.resizeTimeout) {
            clearTimeout(this.resizeTimeout);
        }
        
        console.log('Neon Glow Animation destroyed');
    }
}