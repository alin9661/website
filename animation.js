// Animation 09: 3D Parallax Text Animation Controller

class Parallax3DAnimation {
    constructor(config = {}) {
        this.config = {
            depthLayers: 3,
            parallaxIntensity: 0.4,
            rotationEnabled: true,
            shadowOffset: 8,
            mouseFollowEnabled: true,
            scrollParallaxEnabled: true,
            autoRotation: false,
            autoRotationSpeed: 0.02,
            ...config
        };
        
        this.elements = {
            contentContainer: null,
            text3DContainers: [],
            foregroundTexts: [],
            shadowTexts: [],
            backgroundTexts: [],
            navButtons: [],
            featureItems: []
        };
        
        this.state = {
            mouseX: 0,
            mouseY: 0,
            scrollY: 0,
            windowWidth: window.innerWidth,
            windowHeight: window.innerHeight,
            isAnimating: false,
            animationFrame: null,
            lastMouseTime: 0,
            rotationX: 0,
            rotationY: 0
        };
        
        this.boundMethods = {
            handleMouseMove: this.throttle(this.handleMouseMove.bind(this), 16),
            handleScroll: this.throttle(this.handleScroll.bind(this), 16),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            handleNavClick: this.handleNavClick.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupEventListeners();
        this.calculateInitialValues();
        this.startAnimation();
        
        console.log('3D Parallax Animation initialized');
    }

    findElements() {
        this.elements.contentContainer = document.querySelector('.content-container');
        this.elements.text3DContainers = Array.from(document.querySelectorAll('.text-3d-container'));
        this.elements.foregroundTexts = Array.from(document.querySelectorAll('.text-3d-foreground'));
        this.elements.shadowTexts = Array.from(document.querySelectorAll('.text-3d-shadow'));
        this.elements.backgroundTexts = Array.from(document.querySelectorAll('.text-3d-background'));
        this.elements.navButtons = Array.from(document.querySelectorAll('.nav-button'));
        this.elements.featureItems = Array.from(document.querySelectorAll('.feature-item'));
        
        if (this.elements.text3DContainers.length === 0) {
            console.warn('No 3D text containers found');
            return false;
        }
        
        return true;
    }

    setupEventListeners() {
        // Mouse tracking for parallax
        if (this.config.mouseFollowEnabled) {
            document.addEventListener('mousemove', this.boundMethods.handleMouseMove, { passive: true });
        }
        
        // Scroll tracking for depth parallax
        if (this.config.scrollParallaxEnabled) {
            window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        }
        
        // Window resize
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Navigation buttons
        this.elements.navButtons.forEach(button => {
            button.addEventListener('click', this.boundMethods.handleNavClick);
        });
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.resetAllTransforms();
            } else {
                this.startAnimation();
            }
        });
        
        // Initial reduced motion check
        if (prefersReducedMotion.matches) {
            this.resetAllTransforms();
            return;
        }
    }

    calculateInitialValues() {
        this.state.windowWidth = window.innerWidth;
        this.state.windowHeight = window.innerHeight;
        this.state.mouseX = this.state.windowWidth / 2;
        this.state.mouseY = this.state.windowHeight / 2;
    }

    handleMouseMove(event) {
        this.state.mouseX = event.clientX;
        this.state.mouseY = event.clientY;
        this.state.lastMouseTime = performance.now();
        
        // Calculate normalized mouse position (-1 to 1)
        const normalizedX = (this.state.mouseX / this.state.windowWidth - 0.5) * 2;
        const normalizedY = (this.state.mouseY / this.state.windowHeight - 0.5) * 2;
        
        // Calculate rotation values if enabled
        if (this.config.rotationEnabled) {
            this.state.rotationY = normalizedX * 15; // Max 15 degrees
            this.state.rotationX = -normalizedY * 10; // Max 10 degrees
        }
    }

    handleScroll() {
        this.state.scrollY = window.pageYOffset || document.documentElement.scrollTop;
        
        // Update scroll indicator
        this.updateScrollIndicator();
    }

    handleResize() {
        this.calculateInitialValues();
        this.updateResponsiveSettings();
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    handleNavClick(event) {
        const button = event.target;
        const panelNumber = button.dataset.panel;
        
        // Update active state
        this.elements.navButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Trigger panel navigation
        this.navigateToPanel(panelNumber);
        
        // Create special parallax effect
        this.createNavigationEffect(button);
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
        
        this.updateParallaxEffects();
        
        if (this.config.autoRotation) {
            this.updateAutoRotation();
        }
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateParallaxEffects() {
        // Calculate mouse-based parallax offsets
        const mouseOffsetX = ((this.state.mouseX / this.state.windowWidth) - 0.5) * this.config.parallaxIntensity * 100;
        const mouseOffsetY = ((this.state.mouseY / this.state.windowHeight) - 0.5) * this.config.parallaxIntensity * 100;
        
        // Calculate scroll-based parallax
        const scrollProgress = this.state.scrollY / (document.documentElement.scrollHeight - this.state.windowHeight || 1);
        
        this.elements.text3DContainers.forEach((container, index) => {
            const rect = container.getBoundingClientRect();
            const isVisible = rect.bottom >= 0 && rect.top <= this.state.windowHeight;
            
            if (!isVisible) return;
            
            // Apply mouse parallax
            this.applyMouseParallax(container, mouseOffsetX, mouseOffsetY);
            
            // Apply scroll parallax
            this.applyScrollParallax(container, scrollProgress, index);
            
            // Apply rotation if enabled
            if (this.config.rotationEnabled) {
                this.applyRotation(container);
            }
        });
        
        // Update feature items with depth-based parallax
        this.updateFeatureItemsParallax(mouseOffsetX, mouseOffsetY);
    }

    applyMouseParallax(container, offsetX, offsetY) {
        const foreground = container.querySelector('.text-3d-foreground');
        const shadow = container.querySelector('.text-3d-shadow');
        const background = container.querySelector('.text-3d-background');
        
        if (foreground) {
            foreground.style.setProperty('--mouse-x', `${offsetX * 1}px`);
            foreground.style.setProperty('--mouse-y', `${offsetY * 1}px`);
        }
        
        if (shadow) {
            shadow.style.setProperty('--mouse-x', `${offsetX * 0.5}px`);
            shadow.style.setProperty('--mouse-y', `${offsetY * 0.5}px`);
        }
        
        if (background) {
            background.style.setProperty('--mouse-x', `${offsetX * -0.3}px`);
            background.style.setProperty('--mouse-y', `${offsetY * -0.3}px`);
        }
        
        container.classList.add('parallax-active');
    }

    applyScrollParallax(container, scrollProgress, index) {
        // Different scroll speeds for different layers
        const scrollOffset = scrollProgress * 50 * (index % 3 - 1);
        
        const transform = `translateY(${scrollOffset}px)`;
        container.style.transform = transform;
    }

    applyRotation(container) {
        container.style.setProperty('--rotation-x', `${this.state.rotationX}deg`);
        container.style.setProperty('--rotation-y', `${this.state.rotationY}deg`);
        container.classList.add('rotation-active');
    }

    updateFeatureItemsParallax(offsetX, offsetY) {
        this.elements.featureItems.forEach((item, index) => {
            const depth = parseInt(item.dataset.depth) || 1;
            const depthMultiplier = depth * 0.1;
            
            const itemOffsetX = offsetX * depthMultiplier;
            const itemOffsetY = offsetY * depthMultiplier;
            
            item.style.transform = `translateZ(${depth * 5}px) translateX(${itemOffsetX}px) translateY(${itemOffsetY}px)`;
        });
    }

    updateAutoRotation() {
        const time = performance.now() * 0.001;
        this.state.rotationY = Math.sin(time * this.config.autoRotationSpeed) * 10;
        this.state.rotationX = Math.cos(time * this.config.autoRotationSpeed * 0.7) * 5;
    }

    updateScrollIndicator() {
        const indicator = document.querySelector('.indicator-thumb');
        if (indicator) {
            const scrollProgress = this.state.scrollY / (document.documentElement.scrollHeight - this.state.windowHeight || 1);
            const maxOffset = 160; // 200px track - 40px thumb
            indicator.style.transform = `translateX(${scrollProgress * maxOffset}px)`;
        }
    }

    navigateToPanel(panelNumber) {
        // Emit custom event for comic panel navigation
        const event = new CustomEvent('navigateToPanel', {
            detail: { panelNumber: parseInt(panelNumber) }
        });
        document.dispatchEvent(event);
    }

    createNavigationEffect(button) {
        // Create ripple effect from button
        const rect = button.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Animate nearby text elements
        this.elements.text3DContainers.forEach(container => {
            const containerRect = container.getBoundingClientRect();
            const distance = Math.sqrt(
                Math.pow(containerRect.left - centerX, 2) + 
                Math.pow(containerRect.top - centerY, 2)
            );
            
            if (distance < 300) {
                this.createTextWaveEffect(container, distance);
            }
        });
    }

    createTextWaveEffect(container, distance) {
        const delay = distance * 2; // 2ms per pixel distance
        const intensity = Math.max(0.2, 1 - distance / 300);
        
        setTimeout(() => {
            container.style.transform += ` scale(${1 + intensity * 0.1})`;
            
            setTimeout(() => {
                container.style.transform = container.style.transform.replace(/ scale\([^)]+\)/, '');
            }, 300);
        }, delay);
    }

    updateResponsiveSettings() {
        const isMobile = this.state.windowWidth <= 768;
        const isTablet = this.state.windowWidth > 768 && this.state.windowWidth <= 1024;
        
        if (isMobile) {
            this.config.parallaxIntensity = 0.2;
            this.config.shadowOffset = 4;
            document.documentElement.style.setProperty('--depth-distance', '30px');
        } else if (isTablet) {
            this.config.parallaxIntensity = 0.3;
            this.config.shadowOffset = 6;
            document.documentElement.style.setProperty('--depth-distance', '40px');
        } else {
            this.config.parallaxIntensity = 0.4;
            this.config.shadowOffset = 8;
            document.documentElement.style.setProperty('--depth-distance', '50px');
        }
    }

    resetAllTransforms() {
        this.elements.text3DContainers.forEach(container => {
            container.style.transform = '';
            container.classList.remove('parallax-active', 'rotation-active');
            
            const layers = container.querySelectorAll('.text-3d-foreground, .text-3d-shadow, .text-3d-background');
            layers.forEach(layer => {
                layer.style.removeProperty('--mouse-x');
                layer.style.removeProperty('--mouse-y');
                layer.style.removeProperty('--rotation-x');
                layer.style.removeProperty('--rotation-y');
            });
        });
        
        this.elements.featureItems.forEach(item => {
            item.style.transform = `translateZ(${(parseInt(item.dataset.depth) || 1) * 5}px)`;
        });
    }

    // Advanced features
    setParallaxIntensity(intensity) {
        this.config.parallaxIntensity = Math.max(0, Math.min(1, intensity));
    }

    toggleAutoRotation() {
        this.config.autoRotation = !this.config.autoRotation;
    }

    createGlobalWaveEffect(direction = 'left-to-right') {
        let containers = [...this.elements.text3DContainers];
        
        if (direction === 'right-to-left') {
            containers.reverse();
        } else if (direction === 'center-out') {
            const mid = Math.floor(containers.length / 2);
            const firstHalf = containers.slice(0, mid).reverse();
            const secondHalf = containers.slice(mid);
            containers = this.interleaveArrays(firstHalf, secondHalf);
        }
        
        containers.forEach((container, index) => {
            setTimeout(() => {
                this.createTextWaveEffect(container, 0);
            }, index * 150);
        });
    }

    interleaveArrays(arr1, arr2) {
        const result = [];
        const maxLength = Math.max(arr1.length, arr2.length);
        
        for (let i = 0; i < maxLength; i++) {
            if (i < arr1.length) result.push(arr1[i]);
            if (i < arr2.length) result.push(arr2[i]);
        }
        
        return result;
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            isAnimating: this.state.isAnimating,
            textContainers: this.elements.text3DContainers.length,
            mousePosition: { x: this.state.mouseX, y: this.state.mouseY },
            scrollPosition: this.state.scrollY,
            rotationEnabled: this.config.rotationEnabled,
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
        document.removeEventListener('mousemove', this.boundMethods.handleMouseMove);
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        this.elements.navButtons.forEach(button => {
            button.removeEventListener('click', this.boundMethods.handleNavClick);
        });
        
        // Reset transforms
        this.resetAllTransforms();
        
        console.log('3D Parallax Animation destroyed');
    }
}