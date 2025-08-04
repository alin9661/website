// Animation 08: Water Ripple Background Controller

class WaterRippleBackground {
    constructor(config = {}) {
        this.config = {
            sensitivity: 0.8,
            dampening: 0.98,
            rippleRadius: 3,
            rippleSpeed: 0.25,
            maxRipples: 20,
            autoRipples: true,
            autoRippleInterval: 3000,
            colorIntensity: 0.4,
            ...config
        };
        
        this.elements = {
            canvas: null,
            backgroundContainer: null,
            waterOverlay: null
        };
        
        this.ripples = [];
        this.animationFrame = null;
        this.lastInteractionTime = 0;
        this.autoRippleTimeout = null;
        
        this.state = {
            isAnimating: false,
            canvasWidth: 0,
            canvasHeight: 0,
            mouseX: 0,
            mouseY: 0,
            isMouseDown: false,
            devicePixelRatio: window.devicePixelRatio || 1
        };
        
        this.boundMethods = {
            handleMouseMove: this.throttle(this.handleMouseMove.bind(this), 16),
            handleMouseDown: this.handleMouseDown.bind(this),
            handleMouseUp: this.handleMouseUp.bind(this),
            handleTouchStart: this.handleTouchStart.bind(this),
            handleTouchMove: this.throttle(this.handleTouchMove.bind(this), 16),
            handleTouchEnd: this.handleTouchEnd.bind(this),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupCanvas();
        this.setupEventListeners();
        this.startAnimation();
        
        if (this.config.autoRipples) {
            this.startAutoRipples();
        }
        
        console.log('Water Ripple Background initialized');
    }

    findElements() {
        this.elements.canvas = document.getElementById('ripple-canvas');
        this.elements.backgroundContainer = document.querySelector('.background-container');
        this.elements.waterOverlay = document.querySelector('.water-overlay');
        
        if (!this.elements.canvas) {
            console.warn('Ripple canvas not found');
            return false;
        }
        
        return true;
    }

    setupCanvas() {
        const canvas = this.elements.canvas;
        const rect = canvas.getBoundingClientRect();
        
        // Set canvas size
        this.state.canvasWidth = rect.width * this.state.devicePixelRatio;
        this.state.canvasHeight = rect.height * this.state.devicePixelRatio;
        
        canvas.width = this.state.canvasWidth;
        canvas.height = this.state.canvasHeight;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        // Get context and configure
        this.ctx = canvas.getContext('2d');
        this.ctx.scale(this.state.devicePixelRatio, this.state.devicePixelRatio);
        
        // Initial clear
        this.clearCanvas();
    }

    setupEventListeners() {
        const canvas = this.elements.canvas;
        
        // Mouse events
        canvas.addEventListener('mousemove', this.boundMethods.handleMouseMove, { passive: true });
        canvas.addEventListener('mousedown', this.boundMethods.handleMouseDown);
        canvas.addEventListener('mouseup', this.boundMethods.handleMouseUp);
        canvas.addEventListener('mouseleave', this.boundMethods.handleMouseUp);
        
        // Touch events
        canvas.addEventListener('touchstart', this.boundMethods.handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', this.boundMethods.handleTouchMove, { passive: false });
        canvas.addEventListener('touchend', this.boundMethods.handleTouchEnd, { passive: true });
        
        // Window events
        window.addEventListener('resize', this.boundMethods.handleResize);
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.stopAutoRipples();
            } else {
                this.startAnimation();
                if (this.config.autoRipples) {
                    this.startAutoRipples();
                }
            }
        });
    }

    handleMouseMove(event) {
        const rect = this.elements.canvas.getBoundingClientRect();
        this.state.mouseX = (event.clientX - rect.left) * this.state.devicePixelRatio;
        this.state.mouseY = (event.clientY - rect.top) * this.state.devicePixelRatio;
        
        if (this.state.isMouseDown) {
            this.createRipple(this.state.mouseX, this.state.mouseY, 'small');
        }
    }

    handleMouseDown(event) {
        this.state.isMouseDown = true;
        const rect = this.elements.canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * this.state.devicePixelRatio;
        const y = (event.clientY - rect.top) * this.state.devicePixelRatio;
        
        this.createRipple(x, y, 'medium');
        this.triggerBackgroundEffect();
    }

    handleMouseUp() {
        this.state.isMouseDown = false;
    }

    handleTouchStart(event) {
        event.preventDefault();
        const touch = event.touches[0];
        const rect = this.elements.canvas.getBoundingClientRect();
        const x = (touch.clientX - rect.left) * this.state.devicePixelRatio;
        const y = (touch.clientY - rect.top) * this.state.devicePixelRatio;
        
        this.createRipple(x, y, 'large');
        this.triggerBackgroundEffect();
    }

    handleTouchMove(event) {
        event.preventDefault();
        if (event.touches.length > 0) {
            const touch = event.touches[0];
            const rect = this.elements.canvas.getBoundingClientRect();
            const x = (touch.clientX - rect.left) * this.state.devicePixelRatio;
            const y = (touch.clientY - rect.top) * this.state.devicePixelRatio;
            
            this.createRipple(x, y, 'small');
        }
    }

    handleTouchEnd(event) {
        // Optional: Create final ripple on touch end
        if (event.changedTouches.length > 0) {
            const touch = event.changedTouches[0];
            const rect = this.elements.canvas.getBoundingClientRect();
            const x = (touch.clientX - rect.left) * this.state.devicePixelRatio;
            const y = (touch.clientY - rect.top) * this.state.devicePixelRatio;
            
            this.createRipple(x, y, 'medium');
        }
    }

    handleResize() {
        this.setupCanvas();
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
            this.stopAutoRipples();
        } else {
            this.startAnimation();
            if (this.config.autoRipples) {
                this.startAutoRipples();
            }
        }
    }

    createRipple(x, y, size = 'medium') {
        // Remove oldest ripples if we exceed max
        if (this.ripples.length >= this.config.maxRipples) {
            this.ripples.shift();
        }
        
        const sizeMultipliers = {
            small: 0.5,
            medium: 1,
            large: 1.5
        };
        
        const ripple = {
            x: x / this.state.devicePixelRatio,
            y: y / this.state.devicePixelRatio,
            radius: 0,
            maxRadius: 150 * sizeMultipliers[size],
            speed: this.config.rippleSpeed * (0.8 + Math.random() * 0.4),
            opacity: 0.8,
            age: 0,
            color: this.generateRippleColor(),
            size: size
        };
        
        this.ripples.push(ripple);
        this.lastInteractionTime = performance.now();
    }

    generateRippleColor() {
        const hue = 200 + Math.random() * 60; // Blue to cyan range
        const saturation = 60 + Math.random() * 40;
        const lightness = 50 + Math.random() * 30;
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }

    triggerBackgroundEffect() {
        if (this.elements.backgroundContainer) {
            this.elements.backgroundContainer.classList.add('ripple-active');
            setTimeout(() => {
                this.elements.backgroundContainer.classList.remove('ripple-active');
            }, 500);
        }
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        
        this.state.isAnimating = true;
        this.animate();
    }

    pauseAnimation() {
        this.state.isAnimating = false;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    animate() {
        if (!this.state.isAnimating) return;
        
        this.clearCanvas();
        this.updateRipples();
        this.renderRipples();
        
        this.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateRipples() {
        this.ripples = this.ripples.filter(ripple => {
            ripple.age++;
            ripple.radius += ripple.speed;
            ripple.opacity = Math.max(0, 0.8 * (1 - ripple.radius / ripple.maxRadius));
            
            return ripple.radius < ripple.maxRadius && ripple.opacity > 0.01;
        });
    }

    renderRipples() {
        this.ctx.save();
        
        this.ripples.forEach(ripple => {
            this.ctx.globalAlpha = ripple.opacity * this.config.colorIntensity;
            this.ctx.strokeStyle = ripple.color;
            this.ctx.lineWidth = ripple.size === 'large' ? 3 : ripple.size === 'medium' ? 2 : 1;
            
            this.ctx.beginPath();
            this.ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // Inner ripple for more depth
            if (ripple.radius > 10) {
                this.ctx.globalAlpha = ripple.opacity * 0.3;
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.arc(ripple.x, ripple.y, ripple.radius * 0.6, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        });
        
        this.ctx.restore();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.state.canvasWidth / this.state.devicePixelRatio, this.state.canvasHeight / this.state.devicePixelRatio);
    }

    startAutoRipples() {
        const createAutoRipple = () => {
            if (!this.state.isAnimating) return;
            
            // Only create auto ripples if no recent interaction
            const timeSinceInteraction = performance.now() - this.lastInteractionTime;
            if (timeSinceInteraction > 2000) {
                const x = Math.random() * (this.state.canvasWidth / this.state.devicePixelRatio);
                const y = Math.random() * (this.state.canvasHeight / this.state.devicePixelRatio);
                
                this.createRipple(
                    x * this.state.devicePixelRatio,
                    y * this.state.devicePixelRatio,
                    Math.random() > 0.7 ? 'large' : 'medium'
                );
            }
            
            // Schedule next auto ripple with random interval
            const nextInterval = this.config.autoRippleInterval + (Math.random() - 0.5) * 2000;
            this.autoRippleTimeout = setTimeout(createAutoRipple, nextInterval);
        };
        
        this.autoRippleTimeout = setTimeout(createAutoRipple, this.config.autoRippleInterval);
    }

    stopAutoRipples() {
        if (this.autoRippleTimeout) {
            clearTimeout(this.autoRippleTimeout);
            this.autoRippleTimeout = null;
        }
    }

    // Advanced features
    createRipplePattern(pattern = 'circle', centerX, centerY) {
        const patternX = centerX || this.state.canvasWidth / (2 * this.state.devicePixelRatio);
        const patternY = centerY || this.state.canvasHeight / (2 * this.state.devicePixelRatio);
        
        switch (pattern) {
            case 'circle':
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    const distance = 100;
                    const x = patternX + Math.cos(angle) * distance;
                    const y = patternY + Math.sin(angle) * distance;
                    
                    setTimeout(() => {
                        this.createRipple(x * this.state.devicePixelRatio, y * this.state.devicePixelRatio, 'medium');
                    }, i * 150);
                }
                break;
                
            case 'spiral':
                for (let i = 0; i < 12; i++) {
                    const angle = (i / 12) * Math.PI * 4;
                    const distance = i * 10;
                    const x = patternX + Math.cos(angle) * distance;
                    const y = patternY + Math.sin(angle) * distance;
                    
                    setTimeout(() => {
                        this.createRipple(x * this.state.devicePixelRatio, y * this.state.devicePixelRatio, 'small');
                    }, i * 100);
                }
                break;
                
            case 'wave':
                for (let i = 0; i < 10; i++) {
                    const x = (i / 9) * (this.state.canvasWidth / this.state.devicePixelRatio);
                    const y = patternY + Math.sin((i / 9) * Math.PI * 2) * 50;
                    
                    setTimeout(() => {
                        this.createRipple(x * this.state.devicePixelRatio, y * this.state.devicePixelRatio, 'medium');
                    }, i * 80);
                }
                break;
        }
    }

    setWaterColor(color) {
        if (this.elements.backgroundContainer) {
            this.elements.backgroundContainer.style.background = color;
        }
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            activeRipples: this.ripples.length,
            isAnimating: this.state.isAnimating,
            canvasSize: `${this.state.canvasWidth}x${this.state.canvasHeight}`,
            devicePixelRatio: this.state.devicePixelRatio,
            lastInteractionTime: this.lastInteractionTime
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
        this.stopAutoRipples();
        
        // Remove event listeners
        const canvas = this.elements.canvas;
        if (canvas) {
            canvas.removeEventListener('mousemove', this.boundMethods.handleMouseMove);
            canvas.removeEventListener('mousedown', this.boundMethods.handleMouseDown);
            canvas.removeEventListener('mouseup', this.boundMethods.handleMouseUp);
            canvas.removeEventListener('mouseleave', this.boundMethods.handleMouseUp);
            canvas.removeEventListener('touchstart', this.boundMethods.handleTouchStart);
            canvas.removeEventListener('touchmove', this.boundMethods.handleTouchMove);
            canvas.removeEventListener('touchend', this.boundMethods.handleTouchEnd);
        }
        
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Clear canvas and state
        this.clearCanvas();
        this.ripples = [];
        
        console.log('Water Ripple Background destroyed');
    }
}