// Animation 06: Photo Zoom Background

class PhotoZoomBackground {
    constructor(config = {}) {
        this.config = {
            maxZoom: 1.5,
            minZoom: 1.0,
            zoomSensitivity: 0.8,
            parallaxIntensity: 0.4,
            blurIntensity: 5,
            scrollThrottle: 16,
            layerCount: 3,
            photoUrls: [
                // Placeholder gradients - replace with actual photo URLs
                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdyYWRpZW50IiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDA2NmNjO3N0b3Atb3BhY2l0eTowLjgiIC8+PHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwMDk5ZmY7c3RvcC1vcGFjaXR5OjAuNiIgLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwMGNjZmY7c3RvcC1vcGFjaXR5OjAuOCIgLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0idXJsKCNncmFkaWVudCkiIC8+PC9zdmc+',
                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9InJhZGlhbEdyYWRpZW50IiBjeD0iNTAlIiBjeT0iNTAlIiByPSI1MCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM0ZWNkYzQ7c3RvcC1vcGFjaXR5OjAuNiIgLz48c3RvcCBvZmZzZXQ9IjUwJSIgc3R5bGU9InN0b3AtY29sb3I6IzAwOTljYztzdG9wLW9wYWNpdHk6MC44IiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzAwNjZmZjtzdG9wLW9wYWNpdHk6MC40IiAvPjwvcmFkaWFsR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSJ1cmwoI3JhZGlhbEdyYWRpZW50KSIgLz48L3N2Zz4=',
                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImRpYWdvbmFsR3JhZGllbnQiIHgxPSIwJSIgeTE9IjEwMCUiIHgyPSIxMDAlIiB5Mj0iMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiNmZjZiNmI7c3RvcC1vcGFjaXR5OjAuNSIgLz48c3RvcCBvZmZzZXQ9IjUwJSIgc3R5bGU9InN0b3AtY29sb3I6IzJkMWI2OTtzdG9wLW9wYWNpdHk6MC43IiAvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzBhMGEwYTtzdG9wLW9wYWNpdHk6MC42IiAvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSJ1cmwoI2RpYWdvbmFsR3JhZGllbnQpIiAvPjwvc3ZnPg=='
            ],
            ...config
        };
        
        this.elements = {
            backgroundContainer: null,
            photoZoom: null,
            photoLayers: []
        };
        
        this.state = {
            scrollProgress: 0,
            currentZoom: 1,
            isAnimating: false,
            animationFrame: null,
            mouseX: 0,
            mouseY: 0,
            lastScrollTime: 0,
            documentHeight: 0,
            viewportHeight: 0
        };
        
        this.boundMethods = {
            handleScroll: this.throttle(this.handleScroll.bind(this), this.config.scrollThrottle),
            handleMouseMove: this.throttle(this.handleMouseMove.bind(this), 32),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.calculateDimensions();
        this.loadPhotos();
        this.setupEventListeners();
        this.startAnimation();
        console.log('Photo Zoom Background initialized');
    }

    findElements() {
        this.elements.backgroundContainer = document.querySelector('.background-container');
        this.elements.photoZoom = document.querySelector('.photo-zoom');
        this.elements.photoLayers = Array.from(document.querySelectorAll('.photo-layer'));
        
        if (!this.elements.photoZoom) {
            console.warn('Photo zoom container not found');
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

    loadPhotos() {
        // Load actual photos or use placeholder gradients
        this.elements.photoLayers.forEach((layer, index) => {
            if (this.config.photoUrls[index]) {
                const img = new Image();
                img.onload = () => {
                    layer.style.backgroundImage = `url(${this.config.photoUrls[index]})`;
                    layer.classList.add('photo-loaded');
                };
                img.onerror = () => {
                    console.warn(`Failed to load photo ${index}, using gradient fallback`);
                    layer.classList.add('photo-loaded');
                };
                img.src = this.config.photoUrls[index];
            } else {
                layer.classList.add('photo-loaded');
            }
        });
    }

    setupEventListeners() {
        // Scroll handling for zoom effect
        window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        
        // Mouse movement for subtle parallax
        window.addEventListener('mousemove', this.boundMethods.handleMouseMove, { passive: true });
        
        // Resize handling
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.setStaticZoom();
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
        
        // Update zoom based on scroll
        this.updateZoom();
        
        // Update parallax effects
        this.updateParallax();
        
        // Update blur effects
        this.updateBlur();
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateZoom() {
        // Calculate target zoom based on scroll progress
        const targetZoom = this.config.minZoom + (this.state.scrollProgress * (this.config.maxZoom - this.config.minZoom));
        
        // Smooth interpolation
        const zoomDiff = targetZoom - this.state.currentZoom;
        this.state.currentZoom += zoomDiff * 0.05;
        
        // Update CSS custom properties
        document.documentElement.style.setProperty('--zoom-scale', this.state.currentZoom);
    }

    updateParallax() {
        // Mouse-based parallax
        const mouseParallaxX = (this.state.mouseX - window.innerWidth / 2) * 0.02;
        const mouseParallaxY = (this.state.mouseY - window.innerHeight / 2) * 0.02;
        
        // Scroll-based offset
        const scrollOffset = this.state.scrollProgress * 50;
        
        // Apply different offsets to each layer for depth
        this.elements.photoLayers.forEach((layer, index) => {
            const layerMultiplier = 1 + (index * 0.3);
            const offsetX = mouseParallaxX * layerMultiplier + (scrollOffset * (index + 1) * 0.1);
            const offsetY = mouseParallaxY * layerMultiplier - (scrollOffset * (index + 1) * 0.2);
            
            layer.style.transform = `
                scale(${this.state.currentZoom * (1 - index * 0.1)})
                translateX(${offsetX}px)
                translateY(${offsetY}px)
            `;
        });
        
        // Update CSS custom properties for additional effects
        document.documentElement.style.setProperty('--zoom-offset-x', `${mouseParallaxX}px`);
        document.documentElement.style.setProperty('--zoom-offset-y', `${mouseParallaxY}px`);
    }

    updateBlur() {
        // Progressive blur based on scroll
        const blurAmount = this.state.scrollProgress * this.config.blurIntensity;
        document.documentElement.style.setProperty('--blur-amount', `${blurAmount}px`);
        
        // Different blur amounts for each layer
        this.elements.photoLayers.forEach((layer, index) => {
            const layerBlur = blurAmount * (index + 1) * 0.5;
            layer.style.filter = `blur(${layerBlur}px)`;
        });
    }

    handleScroll() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = this.state.documentHeight - this.state.viewportHeight;
        
        // Calculate scroll progress (0 to 1)
        this.state.scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
        
        this.state.lastScrollTime = performance.now();
    }

    handleMouseMove(event) {
        this.state.mouseX = event.clientX;
        this.state.mouseY = event.clientY;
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

    setStaticZoom() {
        // Set a static 1.2x zoom for reduced motion users
        const staticZoom = 1.2;
        
        document.documentElement.style.setProperty('--zoom-scale', staticZoom);
        document.documentElement.style.setProperty('--zoom-offset-x', '0px');
        document.documentElement.style.setProperty('--zoom-offset-y', '0px');
        document.documentElement.style.setProperty('--blur-amount', '0px');
        
        this.elements.photoLayers.forEach((layer, index) => {
            layer.style.transform = `scale(${staticZoom * (1 - index * 0.1)})`;
            layer.style.filter = 'none';
        });
    }

    // Advanced features
    setPhotos(photoUrls) {
        this.config.photoUrls = photoUrls;
        this.loadPhotos();
    }

    setZoomRange(minZoom, maxZoom) {
        this.config.minZoom = Math.max(0.5, minZoom);
        this.config.maxZoom = Math.min(3, maxZoom);
    }

    setParallaxIntensity(intensity) {
        this.config.parallaxIntensity = Math.max(0, Math.min(1, intensity));
    }

    // Interactive effects
    addClickZoom() {
        this.elements.photoLayers.forEach(layer => {
            layer.addEventListener('click', (e) => {
                const rect = layer.getBoundingClientRect();
                const clickX = (e.clientX - rect.left) / rect.width;
                const clickY = (e.clientY - rect.top) / rect.height;
                
                // Zoom into the clicked point
                this.zoomToPoint(clickX, clickY);
            });
        });
    }

    zoomToPoint(x, y) {
        const targetZoom = this.config.maxZoom;
        const offsetX = (x - 0.5) * -100;
        const offsetY = (y - 0.5) * -100;
        
        // Animate to the clicked point
        const duration = 1000;
        const startTime = performance.now();
        const startZoom = this.state.currentZoom;
        
        const animateZoom = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            
            this.state.currentZoom = startZoom + (targetZoom - startZoom) * easeProgress;
            
            document.documentElement.style.setProperty('--zoom-scale', this.state.currentZoom);
            document.documentElement.style.setProperty('--zoom-offset-x', `${offsetX * easeProgress}px`);
            document.documentElement.style.setProperty('--zoom-offset-y', `${offsetY * easeProgress}px`);
            
            if (progress < 1) {
                requestAnimationFrame(animateZoom);
            }
        };
        
        requestAnimationFrame(animateZoom);
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            scrollProgress: this.state.scrollProgress,
            currentZoom: this.state.currentZoom,
            isAnimating: this.state.isAnimating,
            mousePosition: { x: this.state.mouseX, y: this.state.mouseY },
            layerCount: this.elements.photoLayers.length,
            photosLoaded: this.elements.photoLayers.filter(layer => 
                layer.classList.contains('photo-loaded')
            ).length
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

    // Mobile optimizations
    enableMobileOptimizations() {
        if (window.innerWidth <= 768) {
            this.config.maxZoom = Math.min(this.config.maxZoom, 1.3);
            this.config.blurIntensity *= 0.5;
            this.config.parallaxIntensity *= 0.3;
            
            // Disable mouse parallax on mobile
            window.removeEventListener('mousemove', this.boundMethods.handleMouseMove);
        }
    }

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('mousemove', this.boundMethods.handleMouseMove);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reset styles
        this.elements.photoLayers.forEach(layer => {
            layer.style.transform = '';
            layer.style.filter = '';
        });
        
        // Clear CSS custom properties
        document.documentElement.style.removeProperty('--zoom-scale');
        document.documentElement.style.removeProperty('--zoom-offset-x');
        document.documentElement.style.removeProperty('--zoom-offset-y');
        document.documentElement.style.removeProperty('--blur-amount');
        
        console.log('Photo Zoom Background destroyed');
    }
}