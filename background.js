// Animation 05: Isometric Cityscape Background

class IsometricCityscape {
    constructor(config = {}) {
        this.config = {
            parallaxIntensity: 0.3,
            scrollThrottle: 16,
            buildingMovementSpeed: 0.5,
            colorShiftSpeed: 0.002,
            depthLayers: 3,
            buildingCount: 8,
            ...config
        };
        
        this.elements = {
            backgroundContainer: null,
            cityscape: null,
            buildings: []
        };
        
        this.state = {
            scrollY: 0,
            isAnimating: false,
            animationFrame: null,
            lastScrollTime: 0,
            colorHue: 0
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
        this.setupBuildings();
        this.setupEventListeners();
        this.startAnimation();
        console.log('Isometric Cityscape initialized');
    }

    findElements() {
        this.elements.backgroundContainer = document.querySelector('.background-container');
        this.elements.cityscape = document.querySelector('.cityscape');
        this.elements.buildings = Array.from(document.querySelectorAll('.building'));
        
        if (!this.elements.cityscape) {
            console.warn('Cityscape container not found');
            return false;
        }
        
        return true;
    }

    setupBuildings() {
        this.elements.buildings.forEach((building, index) => {
            // Store original transform values
            const computedStyle = getComputedStyle(building);
            const transform = computedStyle.transform;
            
            building.dataset.originalTransform = transform;
            building.dataset.buildingIndex = index;
            building.dataset.depth = Math.floor(index / (this.config.buildingCount / this.config.depthLayers));
            
            // Add individual movement characteristics
            building.dataset.moveSpeed = (Math.random() * 0.5 + 0.5) * this.config.buildingMovementSpeed;
            building.dataset.floatOffset = Math.random() * Math.PI * 2;
            building.dataset.colorOffset = Math.random() * 360;
        });
    }

    setupEventListeners() {
        // Scroll handling
        window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        
        // Resize handling
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Mouse movement for interactive parallax
        window.addEventListener('mousemove', (e) => {
            this.handleMouseMove(e);
        }, { passive: true });
        
        // Reduced motion support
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
        
        // Update color hue
        this.state.colorHue += this.config.colorShiftSpeed;
        if (this.state.colorHue > 1) this.state.colorHue = 0;
        
        // Update building positions and effects
        this.updateBuildingAnimations(currentTime);
        
        // Update parallax effect
        this.updateParallax();
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateBuildingAnimations(currentTime) {
        this.elements.buildings.forEach((building, index) => {
            const depth = parseInt(building.dataset.depth);
            const moveSpeed = parseFloat(building.dataset.moveSpeed);
            const floatOffset = parseFloat(building.dataset.floatOffset);
            const colorOffset = parseFloat(building.dataset.colorOffset);
            
            // Calculate floating movement
            const floatY = Math.sin(currentTime * 0.001 * moveSpeed + floatOffset) * 5;
            
            // Calculate horizontal drift
            const driftX = Math.cos(currentTime * 0.0005 * moveSpeed) * 10;
            
            // Calculate color shift
            const hue = (this.state.colorHue * 360 + colorOffset) % 360;
            
            // Apply transforms based on depth layer
            const depthMultiplier = 1 + depth * 0.2;
            const scaleMultiplier = 1 - depth * 0.1;
            
            // Update building transform
            building.style.transform = `
                ${building.dataset.originalTransform}
                translateY(${floatY}px)
                translateX(${driftX}px)
                scale(${scaleMultiplier})
            `;
            
            // Update color effects
            building.style.filter = `
                hue-rotate(${hue}deg)
                brightness(${1 + Math.sin(currentTime * 0.002 + floatOffset) * 0.2})
                saturate(${1.2 + Math.cos(currentTime * 0.003 + colorOffset) * 0.3})
            `;
            
            // Update glow intensity
            const glowIntensity = 0.2 + Math.sin(currentTime * 0.004 + floatOffset) * 0.1;
            building.style.boxShadow = `
                0 0 20px rgba(0, 255, 255, ${glowIntensity}),
                inset 0 0 20px rgba(0, 255, 255, ${glowIntensity * 0.5})
            `;
        });
    }

    updateParallax() {
        const parallaxOffset = this.state.scrollY * this.config.parallaxIntensity;
        
        // Update CSS custom property for smooth transform
        document.documentElement.style.setProperty('--parallax-offset', `${parallaxOffset}px`);
        
        // Apply different parallax speeds to depth layers
        this.elements.buildings.forEach(building => {
            const depth = parseInt(building.dataset.depth);
            const layerSpeed = 1 - (depth * 0.3);
            const layerOffset = parallaxOffset * layerSpeed;
            
            // Apply additional depth-based parallax
            const currentTransform = building.style.transform || '';
            building.style.transform = currentTransform.replace(
                /translateZ\([^)]*\)/,
                `translateZ(${layerOffset * 0.1}px)`
            );
        });
    }

    handleScroll() {
        this.state.scrollY = window.pageYOffset || document.documentElement.scrollTop;
        this.state.lastScrollTime = performance.now();
    }

    handleMouseMove(event) {
        if (!this.state.isAnimating) return;
        
        const { clientX, clientY } = event;
        const { innerWidth, innerHeight } = window;
        
        // Calculate mouse position as percentage
        const mouseX = (clientX / innerWidth - 0.5) * 2;
        const mouseY = (clientY / innerHeight - 0.5) * 2;
        
        // Apply subtle mouse parallax
        const mouseParallaxX = mouseX * 20;
        const mouseParallaxY = mouseY * 10;
        
        if (this.elements.cityscape) {
            this.elements.cityscape.style.transform = `
                translateX(calc(-50% + ${mouseParallaxX}px))
                translateY(calc(var(--parallax-offset) + ${mouseParallaxY}px))
            `;
        }
    }

    handleResize() {
        // Update responsive settings
        this.updateResponsiveSettings();
        
        // Recalculate building positions if needed
        this.setupBuildings();
    }

    updateResponsiveSettings() {
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            this.config.parallaxIntensity *= 0.5;
            this.config.buildingMovementSpeed *= 0.7;
            this.config.colorShiftSpeed *= 0.5;
        } else {
            this.config.parallaxIntensity = 0.3;
            this.config.buildingMovementSpeed = 0.5;
            this.config.colorShiftSpeed = 0.002;
        }
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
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

    // Add interactive building hover effects
    addInteractiveEffects() {
        this.elements.buildings.forEach(building => {
            building.addEventListener('mouseenter', () => {
                building.style.filter += ' brightness(1.5) saturate(1.5)';
                building.style.transition = 'filter 0.3s ease';
            });
            
            building.addEventListener('mouseleave', () => {
                building.style.transition = 'filter 0.3s ease';
                // Filter will be overridden by animation loop
            });
        });
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            animationFrameId: this.state.animationFrame,
            isAnimating: this.state.isAnimating,
            buildingCount: this.elements.buildings.length,
            currentHue: this.state.colorHue,
            scrollPosition: this.state.scrollY
        };
    }

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reset building styles
        this.elements.buildings.forEach(building => {
            building.style.transform = '';
            building.style.filter = '';
            building.style.boxShadow = '';
        });
        
        console.log('Isometric Cityscape destroyed');
    }
}