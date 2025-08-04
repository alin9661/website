// Animation 07: Mountain Background with Fog

class MountainBackground {
    constructor(config = {}) {
        this.config = {
            parallaxIntensity: 0.3,
            fogOpacity: 1.0,
            scrollThrottle: 16,
            mountainLayers: 3,
            fogLayers: 2,
            colorShiftEnabled: true,
            ...config
        };
        
        this.elements = {
            backgroundContainer: null,
            mountainSvg: null,
            mountainLayers: [],
            fogLayers: []
        };
        
        this.state = {
            scrollY: 0,
            isAnimating: false,
            animationFrame: null,
            lastScrollTime: 0
        };
        
        this.boundMethods = {
            handleScroll: this.throttle(this.handleScroll.bind(this), this.config.scrollThrottle),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupEventListeners();
        this.startAnimation();
        console.log('Mountain Background initialized');
    }

    findElements() {
        this.elements.backgroundContainer = document.querySelector('.background-container');
        this.elements.mountainSvg = document.querySelector('.mountain-svg');
        this.elements.mountainLayers = Array.from(document.querySelectorAll('.mountain-layer'));
        this.elements.fogLayers = Array.from(document.querySelectorAll('.fog-layer'));
        
        if (!this.elements.mountainSvg) {
            console.warn('Mountain SVG not found');
            return false;
        }
        
        return true;
    }

    setupEventListeners() {
        // Scroll handling for parallax
        window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        
        // Resize handling
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.setStaticMode();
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
        
        // Update parallax effects
        this.updateParallax();
        
        // Update fog effects
        this.updateFog();
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateParallax() {
        const parallaxOffset = this.state.scrollY * this.config.parallaxIntensity;
        
        // Update CSS custom property for main parallax
        document.documentElement.style.setProperty('--parallax-offset', `${parallaxOffset}px`);
        
        // Apply different parallax speeds to mountain layers
        this.elements.mountainLayers.forEach((layer, index) => {
            const layerSpeed = 1 - (index * 0.2); // Back layers move slower
            const layerOffset = parallaxOffset * layerSpeed;
            
            // Apply subtle horizontal movement
            layer.style.transform = `translateX(${layerOffset * 0.5}px)`;
        });
    }

    updateFog() {
        // Adjust fog opacity based on scroll position
        const scrollProgress = Math.min(1, this.state.scrollY / (window.innerHeight * 2));
        const fogOpacity = this.config.fogOpacity * (1 - scrollProgress * 0.3);
        
        document.documentElement.style.setProperty('--fog-opacity', fogOpacity);
        
        // Add subtle fog movement based on scroll
        this.elements.fogLayers.forEach((layer, index) => {
            const scrollBasedOffset = this.state.scrollY * 0.1 * (index + 1);
            layer.style.transform = `translateX(${scrollBasedOffset}px)`;
        });
    }

    handleScroll() {
        this.state.scrollY = window.pageYOffset || document.documentElement.scrollTop;
        this.state.lastScrollTime = performance.now();
    }

    handleResize() {
        // Recalculate any size-dependent properties
        this.updateResponsiveSettings();
    }

    updateResponsiveSettings() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            this.config.parallaxIntensity *= 0.5;
            this.config.fogOpacity *= 0.7;
        } else {
            this.config.parallaxIntensity = 0.3;
            this.config.fogOpacity = 1.0;
        }
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    setStaticMode() {
        // Disable all animations for reduced motion
        document.documentElement.style.setProperty('--parallax-offset', '0px');
        document.documentElement.style.setProperty('--fog-opacity', '0.3');
        
        this.elements.mountainLayers.forEach(layer => {
            layer.style.transform = '';
        });
        
        this.elements.fogLayers.forEach(layer => {
            layer.style.transform = '';
        });
    }

    // Advanced features
    setTimeOfDay(timeOfDay) {
        const times = {
            dawn: {
                background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)',
                mountainColors: ['#8e44ad', '#9b59b6', '#a569bd']
            },
            day: {
                background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #87ceeb 100%)',
                mountainColors: ['#2c3e50', '#34495e', '#455a64']
            },
            sunset: {
                background: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #ff9ff3 100%)',
                mountainColors: ['#e74c3c', '#f39c12', '#8e44ad']
            },
            night: {
                background: 'linear-gradient(135deg, #0f1419 0%, #1a2332 50%, #2d3748 100%)',
                mountainColors: ['#1a202c', '#2d3748', '#4a5568']
            }
        };
        
        const timeConfig = times[timeOfDay] || times.day;
        
        // Update background
        if (this.elements.backgroundContainer) {
            this.elements.backgroundContainer.style.background = timeConfig.background;
        }
        
        // Update mountain colors
        this.elements.mountainLayers.forEach((layer, index) => {
            const path = layer.querySelector('path');
            if (path && timeConfig.mountainColors[index]) {
                path.style.fill = timeConfig.mountainColors[index];
            }
        });
    }

    addInteractiveMountains() {
        this.elements.mountainLayers.forEach(layer => {
            const path = layer.querySelector('path');
            if (path) {
                path.style.cursor = 'pointer';
                
                path.addEventListener('mouseenter', () => {
                    path.style.filter = 'brightness(1.2) saturate(1.3)';
                    path.style.transition = 'filter 0.3s ease';
                });
                
                path.addEventListener('mouseleave', () => {
                    path.style.filter = '';
                });
                
                path.addEventListener('click', () => {
                    this.createMountainRipple(layer);
                });
            }
        });
    }

    createMountainRipple(clickedLayer) {
        // Create a temporary SVG circle for ripple effect
        const svg = this.elements.mountainSvg;
        const ripple = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        
        // Random position on the mountain
        const centerX = Math.random() * 1200;
        const centerY = 400 + Math.random() * 200;
        
        ripple.setAttribute('cx', centerX);
        ripple.setAttribute('cy', centerY);
        ripple.setAttribute('r', 0);
        ripple.setAttribute('fill', 'none');
        ripple.setAttribute('stroke', 'rgba(255, 255, 255, 0.6)');
        ripple.setAttribute('stroke-width', '2');
        
        svg.appendChild(ripple);
        
        // Animate ripple
        const startTime = performance.now();
        const duration = 1500;
        
        const animateRipple = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const radius = progress * 150;
            const opacity = 1 - progress;
            
            ripple.setAttribute('r', radius);
            ripple.setAttribute('stroke', `rgba(255, 255, 255, ${opacity * 0.6})`);
            
            if (progress < 1) {
                requestAnimationFrame(animateRipple);
            } else {
                svg.removeChild(ripple);
            }
        };
        
        requestAnimationFrame(animateRipple);
    }

    // Weather effects
    addWeatherEffect(weatherType) {
        this.removeWeatherEffects();
        
        const svg = this.elements.mountainSvg;
        const weatherGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        weatherGroup.classList.add('weather-effect');
        
        switch (weatherType) {
            case 'rain':
                this.createRainEffect(weatherGroup);
                break;
            case 'snow':
                this.createSnowEffect(weatherGroup);
                break;
            case 'mist':
                this.createMistEffect(weatherGroup);
                break;
        }
        
        svg.appendChild(weatherGroup);
    }

    createRainEffect(group) {
        for (let i = 0; i < 50; i++) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            const x = Math.random() * 1200;
            const y = Math.random() * 800;
            
            line.setAttribute('x1', x);
            line.setAttribute('y1', y);
            line.setAttribute('x2', x);
            line.setAttribute('y2', y + 20);
            line.setAttribute('stroke', 'rgba(135, 206, 235, 0.6)');
            line.setAttribute('stroke-width', '1');
            
            // Animate rain drops
            line.style.animation = `rainDrop ${2 + Math.random() * 2}s linear infinite`;
            line.style.animationDelay = `${Math.random() * 2}s`;
            
            group.appendChild(line);
        }
    }

    createSnowEffect(group) {
        for (let i = 0; i < 30; i++) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            const x = Math.random() * 1200;
            const y = Math.random() * 800;
            
            circle.setAttribute('cx', x);
            circle.setAttribute('cy', y);
            circle.setAttribute('r', 2 + Math.random() * 3);
            circle.setAttribute('fill', 'rgba(255, 255, 255, 0.8)');
            
            // Animate snowflakes
            circle.style.animation = `snowFall ${5 + Math.random() * 5}s ease-in-out infinite`;
            circle.style.animationDelay = `${Math.random() * 5}s`;
            
            group.appendChild(circle);
        }
    }

    createMistEffect(group) {
        // Enhance existing fog layers
        this.elements.fogLayers.forEach(layer => {
            layer.style.opacity = '0.8';
            layer.style.filter = 'blur(8px)';
        });
    }

    removeWeatherEffects() {
        const existing = this.elements.mountainSvg?.querySelector('.weather-effect');
        if (existing) {
            existing.remove();
        }
        
        // Reset fog layers
        this.elements.fogLayers.forEach(layer => {
            layer.style.opacity = '';
            layer.style.filter = '';
        });
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            isAnimating: this.state.isAnimating,
            scrollPosition: this.state.scrollY,
            mountainLayers: this.elements.mountainLayers.length,
            fogLayers: this.elements.fogLayers.length,
            parallaxIntensity: this.config.parallaxIntensity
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

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Remove weather effects
        this.removeWeatherEffects();
        
        // Reset CSS custom properties
        document.documentElement.style.removeProperty('--parallax-offset');
        document.documentElement.style.removeProperty('--fog-opacity');
        
        console.log('Mountain Background destroyed');
    }
}