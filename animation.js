// Animation 08: Slide Up Animation Controller

class SlideUpAnimation {
    constructor(config = {}) {
        this.config = {
            threshold: 0.3,
            rootMargin: '0px 0px -100px 0px',
            staggerDelay: 150,
            animationDuration: 800,
            autoStart: true,
            observeOnce: true,
            ...config
        };
        
        this.elements = {
            slideUpTexts: [],
            heroElements: [],
            contentSections: []
        };
        
        this.state = {
            observer: null,
            animatedElements: new Set(),
            isInitialized: false,
            pendingAnimations: []
        };
        
        this.boundMethods = {
            handleIntersection: this.handleIntersection.bind(this),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            handleResize: this.throttle(this.handleResize.bind(this), 250)
        };
    }

    init() {
        this.findElements();
        this.setupIntersectionObserver();
        this.setupEventListeners();
        
        if (this.config.autoStart) {
            this.startObserving();
        }
        
        this.state.isInitialized = true;
        console.log('Slide Up Animation initialized');
    }

    findElements() {
        this.elements.slideUpTexts = Array.from(document.querySelectorAll('.slide-up-text'));
        this.elements.heroElements = Array.from(document.querySelectorAll('.hero-section .slide-up-text'));
        this.elements.contentSections = Array.from(document.querySelectorAll('.content-section'));
        
        if (this.elements.slideUpTexts.length === 0) {
            console.warn('No slide-up text elements found');
            return false;
        }
        
        // Pre-process elements for animation
        this.prepareElements();
        return true;
    }

    prepareElements() {
        this.elements.slideUpTexts.forEach((element, index) => {
            // Add unique identifier
            element.dataset.slideIndex = index;
            
            // Set initial state
            element.classList.remove('slide-up-active');
            
            // Parse delay from data attribute
            const delay = parseInt(element.dataset.delay) || 0;
            element.dataset.parsedDelay = delay;
        });
    }

    setupIntersectionObserver() {
        // Create intersection observer for viewport detection
        this.state.observer = new IntersectionObserver(
            this.boundMethods.handleIntersection,
            {
                threshold: this.config.threshold,
                rootMargin: this.config.rootMargin
            }
        );
    }

    setupEventListeners() {
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Resize handling for responsive adjustments
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.setReducedMotionMode();
            } else {
                this.setNormalMotionMode();
            }
        });
        
        // Initialize reduced motion if already set
        if (prefersReducedMotion.matches) {
            this.setReducedMotionMode();
        }
    }

    startObserving() {
        // Start observing all slide-up elements
        this.elements.slideUpTexts.forEach(element => {
            this.state.observer.observe(element);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            const element = entry.target;
            const slideIndex = parseInt(element.dataset.slideIndex);
            
            if (entry.isIntersecting && !this.state.animatedElements.has(slideIndex)) {
                this.triggerSlideUpAnimation(element);
                
                // Mark as animated
                this.state.animatedElements.add(slideIndex);
                
                // Stop observing if configured to observe once
                if (this.config.observeOnce) {
                    this.state.observer.unobserve(element);
                }
            } else if (!entry.isIntersecting && !this.config.observeOnce) {
                // Reset animation if element leaves viewport and we're not in "observe once" mode
                this.resetSlideUpAnimation(element);
                this.state.animatedElements.delete(slideIndex);
            }
        });
    }

    triggerSlideUpAnimation(element) {
        const delay = parseInt(element.dataset.parsedDelay) || 0;
        
        // Handle staggered animations within the same container
        const container = element.closest('.content-section, .hero-section, .interactive-section, .footer-section');
        const containerElements = container ? Array.from(container.querySelectorAll('.slide-up-text')) : [element];
        
        if (containerElements.length > 1 && containerElements.includes(element)) {
            // Staggered animation for multiple elements
            this.triggerStaggeredAnimation(containerElements);
        } else {
            // Single element animation
            setTimeout(() => {
                element.classList.add('slide-up-active');
                this.onAnimationStart(element);
            }, delay);
        }
    }

    triggerStaggeredAnimation(elements) {
        elements.forEach((element, index) => {
            const baseDelay = parseInt(element.dataset.parsedDelay) || 0;
            const staggerDelay = index * this.config.staggerDelay;
            const totalDelay = baseDelay + staggerDelay;
            
            setTimeout(() => {
                if (!element.classList.contains('slide-up-active')) {
                    element.classList.add('slide-up-active');
                    this.onAnimationStart(element);
                }
            }, totalDelay);
        });
    }

    resetSlideUpAnimation(element) {
        element.classList.remove('slide-up-active');
        this.onAnimationReset(element);
    }

    onAnimationStart(element) {
        // Callback for when animation starts
        element.dispatchEvent(new CustomEvent('slideUpStart', {
            detail: { element, timestamp: performance.now() }
        }));
    }

    onAnimationReset(element) {
        // Callback for when animation resets
        element.dispatchEvent(new CustomEvent('slideUpRest', {
            detail: { element, timestamp: performance.now() }
        }));
    }

    handleVisibilityChange() {
        if (document.hidden) {
            // Pause any pending animations when tab becomes hidden
            this.pauseAnimations();
        } else {
            // Resume animations when tab becomes visible
            this.resumeAnimations();
        }
    }

    handleResize() {
        // Recalculate any size-dependent properties
        this.updateResponsiveSettings();
    }

    updateResponsiveSettings() {
        const isMobile = window.innerWidth <= 768;
        const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
        
        if (isMobile) {
            document.documentElement.style.setProperty('--slide-duration', '0.6s');
            document.documentElement.style.setProperty('--slide-distance', '40px');
        } else if (isTablet) {
            document.documentElement.style.setProperty('--slide-duration', '0.7s');
            document.documentElement.style.setProperty('--slide-distance', '50px');
        } else {
            document.documentElement.style.setProperty('--slide-duration', '0.8s');
            document.documentElement.style.setProperty('--slide-distance', '60px');
        }
    }

    pauseAnimations() {
        // Implementation for pausing animations
        this.elements.slideUpTexts.forEach(element => {
            element.style.animationPlayState = 'paused';
        });
    }

    resumeAnimations() {
        // Implementation for resuming animations
        this.elements.slideUpTexts.forEach(element => {
            element.style.animationPlayState = 'running';
        });
    }

    setReducedMotionMode() {
        document.body.classList.add('reduced-motion');
        
        // Instantly show all elements in reduced motion mode
        this.elements.slideUpTexts.forEach(element => {
            element.classList.add('slide-up-active');
        });
    }

    setNormalMotionMode() {
        document.body.classList.remove('reduced-motion');
        
        // Reset animations for normal motion
        this.state.animatedElements.clear();
        this.elements.slideUpTexts.forEach(element => {
            element.classList.remove('slide-up-active');
        });
        
        this.startObserving();
    }

    // Advanced features
    animateElementManually(selector, delay = 0) {
        const element = document.querySelector(selector);
        if (element) {
            setTimeout(() => {
                element.classList.add('slide-up-active');
                this.onAnimationStart(element);
            }, delay);
        }
    }

    createSequentialAnimation(selectors, intervalDelay = 200) {
        selectors.forEach((selector, index) => {
            setTimeout(() => {
                this.animateElementManually(selector);
            }, index * intervalDelay);
        });
    }

    resetAllAnimations() {
        this.state.animatedElements.clear();
        this.elements.slideUpTexts.forEach(element => {
            element.classList.remove('slide-up-active');
        });
        
        // Restart observing
        this.startObserving();
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            totalElements: this.elements.slideUpTexts.length,
            animatedElements: this.state.animatedElements.size,
            pendingAnimations: this.state.pendingAnimations.length,
            observerActive: !!this.state.observer,
            isInitialized: this.state.isInitialized
        };
    }

    // Wave effect across elements
    createWaveEffect(direction = 'top-to-bottom', delay = 100) {
        let elements = [...this.elements.slideUpTexts];
        
        if (direction === 'bottom-to-top') {
            elements.reverse();
        } else if (direction === 'center-out') {
            const mid = Math.floor(elements.length / 2);
            const firstHalf = elements.slice(0, mid).reverse();
            const secondHalf = elements.slice(mid);
            elements = this.interleaveArrays(firstHalf, secondHalf);
        }
        
        // Reset all first
        elements.forEach(element => {
            element.classList.remove('slide-up-active');
        });
        
        // Trigger wave
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('slide-up-active');
                this.onAnimationStart(element);
            }, index * delay);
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
        // Clean up observer
        if (this.state.observer) {
            this.state.observer.disconnect();
            this.state.observer = null;
        }
        
        // Remove event listeners
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        
        // Clear state
        this.state.animatedElements.clear();
        this.state.pendingAnimations = [];
        
        // Reset elements
        this.elements.slideUpTexts.forEach(element => {
            element.classList.remove('slide-up-active');
            delete element.dataset.slideIndex;
            delete element.dataset.parsedDelay;
        });
        
        console.log('Slide Up Animation destroyed');
    }
}