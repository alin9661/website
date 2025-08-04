// Animation 06: Liquid Fill Text Animation

class LiquidFillAnimation {
    constructor(config = {}) {
        this.config = {
            fillSpeed: 0.02,
            maxFillHeight: 100,
            waveAmplitude: 20,
            waveFrequency: 0.01,
            scrollSensitivity: 0.8,
            autoFill: false,
            fillDirection: 'bottom-to-top',
            liquidColors: [
                '#00d4ff', '#0099cc', '#ff6b6b', '#4ecdc4'
            ],
            ...config
        };
        
        this.elements = {
            liquidTexts: [],
            liquidFills: [],
            waves: [],
            scrollIndicator: null
        };
        
        this.state = {
            scrollProgress: 0,
            fillHeight: 0,
            isAnimating: false,
            animationFrame: null,
            waveOffset: 0,
            lastScrollTime: 0,
            documentHeight: 0,
            viewportHeight: 0
        };
        
        this.boundMethods = {
            handleScroll: this.throttle(this.handleScroll.bind(this), 16),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.calculateDimensions();
        this.setupEventListeners();
        this.startAnimation();
        console.log('Liquid Fill Animation initialized');
    }

    findElements() {
        this.elements.liquidTexts = Array.from(document.querySelectorAll('.liquid-text, .liquid-subtitle'));
        this.elements.liquidFills = Array.from(document.querySelectorAll('.liquid-fill'));
        this.elements.waves = Array.from(document.querySelectorAll('.liquid-wave'));
        this.elements.scrollIndicator = document.querySelector('.scroll-indicator');
        
        if (this.elements.liquidTexts.length === 0) {
            console.warn('No liquid text elements found');
            return false;
        }
        
        return true;
    }

    calculateDimensions() {
        this.state.documentHeight = Math.max(
            document.body.scrollHeight,
            document.body.offsetHeight,
            document.documentElement.clientHeight,
            document.documentElement.scrollHeight,
            document.documentElement.offsetHeight
        );
        
        this.state.viewportHeight = window.innerHeight;
    }

    setupEventListeners() {
        // Scroll handling for liquid fill effect
        window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        
        // Resize handling
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Click to reset animation
        this.elements.liquidTexts.forEach(text => {
            text.addEventListener('click', () => {
                this.resetFill();
            });
        });
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.setStaticFill();
            } else {
                this.startAnimation();
            }
        });
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        
        this.state.isAnimating = true;
        this.animate();
    }

    pauseAnimation() {
        this.state.isAnimating = false;
        
        if (this.state.animationFrame) {
            cancelAnimationFrame(this.state.animationFrame);
            this.state.animationFrame = null;
        }
    }

    animate() {
        if (!this.state.isAnimating) return;
        
        const currentTime = performance.now();
        
        // Update wave animations
        this.state.waveOffset += this.config.waveFrequency;
        if (this.state.waveOffset > Math.PI * 2) {
            this.state.waveOffset = 0;
        }
        
        // Update liquid fill based on scroll
        this.updateLiquidFill();
        
        // Update wave positions
        this.updateWaves(currentTime);
        
        // Update scroll indicator
        this.updateScrollIndicator();
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateLiquidFill() {
        const targetFillHeight = this.state.scrollProgress * this.config.maxFillHeight;
        
        // Smooth interpolation towards target
        const fillDiff = targetFillHeight - this.state.fillHeight;
        this.state.fillHeight += fillDiff * this.config.fillSpeed;
        
        // Apply clip-path to all liquid fills
        this.elements.liquidFills.forEach(fill => {
            const clipPath = this.generateClipPath(this.state.fillHeight);
            fill.style.clipPath = clipPath;
        });
        
        // Update CSS custom property
        document.documentElement.style.setProperty('--liquid-fill-height', `${this.state.fillHeight}%`);
    }

    generateClipPath(fillHeight) {
        // Create a wavy bottom edge for the liquid
        const wavePoints = [];
        const steps = 20;
        
        for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * 100;
            const waveOffset = Math.sin((i / steps) * Math.PI * 4 + this.state.waveOffset) * 2;
            const y = 100 - fillHeight + waveOffset;
            wavePoints.push(`${x}% ${Math.max(0, Math.min(100, y))}%`);
        }
        
        // Complete the polygon
        const clipPath = `polygon(
            0% ${100 - fillHeight}%,
            ${wavePoints.join(', ')},
            100% 100%,
            0% 100%
        )`;
        
        return clipPath;
    }

    updateWaves(currentTime) {
        this.elements.waves.forEach((wave, index) => {
            const phase = (index * Math.PI * 2) / this.elements.waves.length;
            const offset = Math.sin(currentTime * 0.001 + phase) * this.config.waveAmplitude;
            
            // Update wave transform
            wave.style.transform = `translateX(calc(-50% + ${offset}px))`;
            
            // Update wave opacity based on fill height
            const opacity = Math.min(1, this.state.fillHeight / 50);
            wave.style.opacity = opacity * (0.8 - index * 0.2);
        });
    }

    updateScrollIndicator() {
        if (!this.elements.scrollIndicator) return;
        
        const opacity = Math.max(0, 1 - this.state.scrollProgress * 2);
        this.elements.scrollIndicator.style.opacity = opacity;
        
        if (this.state.scrollProgress > 0.5) {
            this.elements.scrollIndicator.style.pointerEvents = 'none';
        } else {
            this.elements.scrollIndicator.style.pointerEvents = 'auto';
        }
    }

    handleScroll() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = this.state.documentHeight - this.state.viewportHeight;
        
        // Calculate scroll progress (0 to 1)
        this.state.scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
        
        // Update scroll progress for other components
        document.documentElement.style.setProperty('--scroll-progress', this.state.scrollProgress);
        
        this.state.lastScrollTime = performance.now();
    }

    handleResize() {
        this.calculateDimensions();
        this.handleScroll(); // Recalculate scroll progress
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    resetFill() {
        this.state.fillHeight = 0;
        this.state.scrollProgress = 0;
        
        // Animate scroll to top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Reset fill visual immediately
        this.elements.liquidFills.forEach(fill => {
            fill.style.clipPath = 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)';
        });
    }

    setStaticFill() {
        // Set a static 50% fill for reduced motion users
        const staticFillHeight = 50;
        
        this.elements.liquidFills.forEach(fill => {
            fill.style.clipPath = `polygon(0 ${100 - staticFillHeight}%, 100% ${100 - staticFillHeight}%, 100% 100%, 0 100%)`;
        });
    }

    // Advanced features
    addCustomColors(colors) {
        this.config.liquidColors = colors;
        this.updateLiquidColors();
    }

    updateLiquidColors() {
        const gradient = `linear-gradient(135deg, ${this.config.liquidColors.join(', ')})`;
        
        this.elements.liquidFills.forEach(fill => {
            const content = fill.querySelector('.liquid-content');
            if (content) {
                content.style.background = gradient;
                content.style.backgroundSize = '200% 200%';
            }
        });
    }

    setFillSpeed(speed) {
        this.config.fillSpeed = Math.max(0.001, Math.min(0.1, speed));
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            scrollProgress: this.state.scrollProgress,
            fillHeight: this.state.fillHeight,
            isAnimating: this.state.isAnimating,
            waveOffset: this.state.waveOffset,
            elementsCount: {
                texts: this.elements.liquidTexts.length,
                fills: this.elements.liquidFills.length,
                waves: this.elements.waves.length
            }
        };
    }

    // Utility function for throttling
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Touch device optimizations
    enableTouchOptimizations() {
        // Reduce animation complexity on touch devices
        if ('ontouchstart' in window) {
            this.config.waveAmplitude *= 0.5;
            this.config.fillSpeed *= 1.5; // Faster response on mobile
            
            // Simplify wave animations
            this.elements.waves.forEach(wave => {
                wave.style.animation = 'none';
            });
        }
    }

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reset styles
        this.elements.liquidFills.forEach(fill => {
            fill.style.clipPath = '';
        });
        
        // Clear CSS custom properties
        document.documentElement.style.removeProperty('--liquid-fill-height');
        document.documentElement.style.removeProperty('--scroll-progress');
        
        console.log('Liquid Fill Animation destroyed');
    }
}