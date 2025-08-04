// Animation 02: 3D Flip Text Controller

class FlipTextAnimator {
    constructor(config = {}) {
        this.config = {
            flipDuration: 800,
            staggerDelay: 300,
            autoStart: true,
            clickToRestart: true,
            cycleInterval: 4000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            ...config
        };
        
        this.flipTexts = [];
        this.animationTimeouts = [];
        this.isAnimating = false;
        this.currentCycle = 0;
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.setupKeyboardControls();
        
        if (this.config.autoStart) {
            this.startInitialAnimation();
        }
    }
    
    setupElements() {
        // Get all flip text elements
        this.flipTexts = Array.from(document.querySelectorAll('.flip-text'));
        this.restartBtn = document.querySelector('.restart-btn');
        this.perspectiveWrapper = document.querySelector('.perspective-wrapper');
        
        // Initialize flip text elements
        this.flipTexts.forEach((element, index) => {
            element.dataset.index = index;
            element.classList.add('loading');
            
            // Store original text content
            const frontLayer = element.querySelector('.text-layer.front');
            const backLayer = element.querySelector('.text-layer.back');
            
            if (frontLayer) element.dataset.frontText = frontLayer.textContent;
            if (backLayer) element.dataset.backText = backLayer.textContent;
        });
        
        console.log(`FlipTextAnimator initialized with ${this.flipTexts.length} text elements`);
    }
    
    setupEventListeners() {
        // Restart button
        if (this.restartBtn && this.config.clickToRestart) {
            this.restartBtn.addEventListener('click', () => this.restartAnimation());
        }
        
        // Click on text elements to flip individually
        this.flipTexts.forEach(element => {
            element.addEventListener('click', () => {
                if (!this.isAnimating) {
                    this.flipSingleElement(element);
                }
            });
        });
        
        // Visibility API for performance
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAnimation();
            } else {
                this.resumeAnimation();
            }
        });
    }
    
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.restartAnimation();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextCycle();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousCycle();
                    break;
            }
        });
    }
    
    startInitialAnimation() {
        // Remove loading state and start animation
        setTimeout(() => {
            this.flipTexts.forEach((element, index) => {
                setTimeout(() => {
                    element.classList.remove('loading');
                    element.classList.add('loaded', 'initial-load');
                }, index * this.config.staggerDelay);
            });
            
            // Start cycling after initial animation
            setTimeout(() => {
                this.startCycling();
            }, this.flipTexts.length * this.config.staggerDelay + 1000);
        }, 500);
    }
    
    startCycling() {
        if (this.config.cycleInterval > 0) {
            this.cycleInterval = setInterval(() => {
                this.nextCycle();
            }, this.config.cycleInterval);
        }
    }
    
    stopCycling() {
        if (this.cycleInterval) {
            clearInterval(this.cycleInterval);
            this.cycleInterval = null;
        }
    }
    
    nextCycle() {
        if (this.isAnimating) return;
        
        this.currentCycle++;
        this.performFlipSequence();
    }
    
    previousCycle() {
        if (this.isAnimating) return;
        
        this.currentCycle = Math.max(0, this.currentCycle - 1);
        this.performFlipSequence();
    }
    
    performFlipSequence() {
        this.isAnimating = true;
        
        // Clear any existing timeouts
        this.animationTimeouts.forEach(timeout => clearTimeout(timeout));
        this.animationTimeouts = [];
        
        // Stagger the flip animations
        this.flipTexts.forEach((element, index) => {
            const timeout = setTimeout(() => {
                this.flipSingleElement(element);
            }, index * this.config.staggerDelay);
            
            this.animationTimeouts.push(timeout);
        });
        
        // Mark animation as complete
        const totalDuration = (this.flipTexts.length * this.config.staggerDelay) + this.config.flipDuration;
        const completionTimeout = setTimeout(() => {
            this.isAnimating = false;
        }, totalDuration);
        
        this.animationTimeouts.push(completionTimeout);
    }
    
    flipSingleElement(element) {
        if (element.classList.contains('flipping')) return;
        
        element.classList.add('flipping');
        
        // Apply perspective effect
        if (this.perspectiveWrapper) {
            this.perspectiveWrapper.style.perspectiveOrigin = this.calculatePerspectiveOrigin(element);
        }
        
        // Remove flipping class after animation
        setTimeout(() => {
            element.classList.remove('flipping');
            
            // Swap the front and back text content for next flip
            this.swapTextContent(element);
        }, this.config.flipDuration);
        
        // Add visual feedback
        this.addRippleEffect(element);
    }
    
    swapTextContent(element) {
        const frontLayer = element.querySelector('.text-layer.front');
        const backLayer = element.querySelector('.text-layer.back');
        
        if (frontLayer && backLayer) {
            const frontContent = frontLayer.textContent;
            const backContent = backLayer.textContent;
            
            frontLayer.textContent = backContent;
            backLayer.textContent = frontContent;
        }
    }
    
    calculatePerspectiveOrigin(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        const originX = (centerX / viewportWidth) * 100;
        const originY = (centerY / viewportHeight) * 100;
        
        return `${originX}% ${originY}%`;
    }
    
    addRippleEffect(element) {
        const ripple = document.createElement('div');
        ripple.classList.add('flip-ripple');
        ripple.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: translate(-50%, -50%) scale(0);
            animation: rippleExpand 0.6s ease-out forwards;
            pointer-events: none;
            z-index: 1000;
        `;
        
        element.style.position = 'relative';
        element.appendChild(ripple);
        
        // Remove ripple after animation
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }
    
    restartAnimation() {
        // Stop current cycling
        this.stopCycling();
        
        // Reset all elements
        this.flipTexts.forEach(element => {
            element.classList.remove('flipping', 'initial-load', 'loaded');
            element.classList.add('loading');
            
            // Reset text content to original
            const frontLayer = element.querySelector('.text-layer.front');
            const backLayer = element.querySelector('.text-layer.back');
            
            if (frontLayer && element.dataset.frontText) {
                frontLayer.textContent = element.dataset.frontText;
            }
            if (backLayer && element.dataset.backText) {
                backLayer.textContent = element.dataset.backText;
            }
        });
        
        // Clear timeouts
        this.animationTimeouts.forEach(timeout => clearTimeout(timeout));
        this.animationTimeouts = [];
        
        this.currentCycle = 0;
        this.isAnimating = false;
        
        // Restart with delay
        setTimeout(() => {
            this.startInitialAnimation();
        }, 300);
    }
    
    pauseAnimation() {
        this.stopCycling();
        // Preserve current state but stop cycling
    }
    
    resumeAnimation() {
        if (!this.isAnimating && this.config.cycleInterval > 0) {
            this.startCycling();
        }
    }
    
    // Public API methods
    setConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        
        // Update CSS custom properties
        document.documentElement.style.setProperty('--flip-duration', `${this.config.flipDuration}ms`);
        document.documentElement.style.setProperty('--flip-delay-base', `${this.config.staggerDelay}ms`);
    }
    
    destroy() {
        this.stopCycling();
        this.animationTimeouts.forEach(timeout => clearTimeout(timeout));
        
        // Remove event listeners
        if (this.restartBtn) {
            this.restartBtn.removeEventListener('click', this.restartAnimation);
        }
        
        this.flipTexts.forEach(element => {
            element.removeEventListener('click', this.flipSingleElement);
        });
        
        document.removeEventListener('keydown', this.setupKeyboardControls);
        document.removeEventListener('visibilitychange', this.pauseAnimation);
    }
}

// Add ripple animation CSS
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes rippleExpand {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new FlipTextAnimator(config.animation);
        })
        .catch(() => {
            // Fallback with default config
            console.log('Using default configuration');
            new FlipTextAnimator();
        });
});

// Export for external use
window.FlipTextAnimator = FlipTextAnimator;