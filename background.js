// Animation 09: Comic Panel Background Controller

class ComicPanelBackground {
    constructor(config = {}) {
        this.config = {
            scrollSpeed: 0.5,
            panelSpacing: 100,
            autoProgress: false,
            autoProgressSpeed: 5000,
            loopAnimation: true,
            transitionDuration: 800,
            ...config
        };
        
        this.elements = {
            backgroundContainer: null,
            comicStrip: null,
            comicPanels: [],
            speechBubbles: [],
            characters: [],
            panelEffects: []
        };
        
        this.state = {
            currentPanel: 1,
            totalPanels: 5,
            isAnimating: false,
            animationFrame: null,
            autoProgressTimer: null,
            scrollY: 0,
            lastScrollTime: 0
        };
        
        this.boundMethods = {
            handleScroll: this.throttle(this.handleScroll.bind(this), 16),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            handlePanelNavigation: this.handlePanelNavigation.bind(this),
            animate: this.animate.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupEventListeners();
        this.initializePanels();
        this.startAnimation();
        
        if (this.config.autoProgress) {
            this.startAutoProgress();
        }
        
        console.log('Comic Panel Background initialized');
    }

    findElements() {
        this.elements.backgroundContainer = document.querySelector('.background-container');
        this.elements.comicStrip = document.querySelector('.comic-strip');
        this.elements.comicPanels = Array.from(document.querySelectorAll('.comic-panel'));
        this.elements.speechBubbles = Array.from(document.querySelectorAll('.speech-bubble'));
        this.elements.characters = Array.from(document.querySelectorAll('.character'));
        this.elements.panelEffects = Array.from(document.querySelectorAll('.panel-effects'));
        
        if (!this.elements.comicStrip || this.elements.comicPanels.length === 0) {
            console.warn('Comic strip or panels not found');
            return false;
        }
        
        this.state.totalPanels = this.elements.comicPanels.length;
        return true;
    }

    setupEventListeners() {
        // Scroll tracking for panel progression
        window.addEventListener('scroll', this.boundMethods.handleScroll, { passive: true });
        
        // Window resize
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Panel navigation from 3D text component
        document.addEventListener('navigateToPanel', this.boundMethods.handlePanelNavigation);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.stopAutoProgress();
            } else {
                this.startAnimation();
                if (this.config.autoProgress) {
                    this.startAutoProgress();
                }
            }
        });
    }

    initializePanels() {
        // Set initial panel state
        this.updatePanelDisplay(this.state.currentPanel);
        
        // Stagger character animations
        this.staggerCharacterAnimations();
        
        // Initialize panel effects
        this.initializePanelEffects();
    }

    handleScroll() {
        this.state.scrollY = window.pageYOffset || document.documentElement.scrollTop;
        this.state.lastScrollTime = performance.now();
        
        // Calculate which panel should be active based on scroll
        const scrollProgress = this.state.scrollY / (document.documentElement.scrollHeight - window.innerHeight || 1);
        const targetPanel = Math.ceil(scrollProgress * this.state.totalPanels) || 1;
        
        // Update panel if changed
        if (targetPanel !== this.state.currentPanel && targetPanel <= this.state.totalPanels) {
            this.navigateToPanel(targetPanel);
        }
        
        // Apply scroll-based parallax to individual elements
        this.updateScrollParallax();
    }

    handleResize() {
        // Recalculate panel positions
        this.updatePanelDisplay(this.state.currentPanel);
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
            this.stopAutoProgress();
        } else {
            this.startAnimation();
            if (this.config.autoProgress) {
                this.startAutoProgress();
            }
        }
    }

    handlePanelNavigation(event) {
        const targetPanel = event.detail.panelNumber;
        this.navigateToPanel(targetPanel);
    }

    navigateToPanel(panelNumber) {
        if (panelNumber < 1 || panelNumber > this.state.totalPanels || panelNumber === this.state.currentPanel) {
            return;
        }
        
        this.state.currentPanel = panelNumber;
        this.updatePanelDisplay(panelNumber);
        this.triggerPanelEffects(panelNumber);
        
        // Reset auto progress timer
        if (this.config.autoProgress) {
            this.resetAutoProgress();
        }
    }

    updatePanelDisplay(panelNumber) {
        // Update comic strip position
        this.elements.comicStrip.className = `comic-strip panel-${panelNumber}-active`;
        
        // Update active panel
        this.elements.comicPanels.forEach((panel, index) => {
            panel.classList.toggle('active', index + 1 === panelNumber);
        });
        
        // Emit panel change event
        const event = new CustomEvent('panelChanged', {
            detail: { panelNumber, totalPanels: this.state.totalPanels }
        });
        document.dispatchEvent(event);
    }

    triggerPanelEffects(panelNumber) {
        const panel = this.elements.comicPanels[panelNumber - 1];
        if (!panel) return;
        
        // Animate speech bubble
        const speechBubble = panel.querySelector('.speech-bubble');
        if (speechBubble) {
            speechBubble.style.animation = 'none';
            speechBubble.offsetHeight; // Trigger reflow
            speechBubble.style.animation = 'bubbleBounce 2s ease-in-out infinite';
        }
        
        // Animate character
        const character = panel.querySelector('.character');
        if (character) {
            character.style.animation = 'none';
            character.offsetHeight; // Trigger reflow
            character.style.animation = 'characterIdle 3s ease-in-out infinite';
        }
        
        // Trigger special panel-specific effects
        this.triggerSpecialEffects(panelNumber);
    }

    triggerSpecialEffects(panelNumber) {
        const panel = this.elements.comicPanels[panelNumber - 1];
        if (!panel) return;
        
        switch (panelNumber) {
            case 1:
                this.createOriginEffect(panel);
                break;
            case 2:
                this.createChallengeEffect(panel);
                break;
            case 3:
                this.createJourneyEffect(panel);
                break;
            case 4:
                this.createDiscoveryEffect(panel);
                break;
            case 5:
                this.createResolutionEffect(panel);
                break;
        }
    }

    createOriginEffect(panel) {
        const burst = panel.querySelector('.effect-burst');
        if (burst) {
            burst.style.animation = 'none';
            burst.offsetHeight;
            burst.style.animation = 'burstEffect 2s ease-in-out infinite';
        }
    }

    createChallengeEffect(panel) {
        const lightning = panel.querySelector('.effect-lightning');
        if (lightning) {
            lightning.style.animation = 'none';
            lightning.offsetHeight;
            lightning.style.animation = 'lightningFlash 1.5s ease-in-out infinite';
        }
    }

    createJourneyEffect(panel) {
        const speedLines = panel.querySelector('.effect-speed-lines');
        if (speedLines) {
            speedLines.style.animation = 'none';
            speedLines.offsetHeight;
            speedLines.style.animation = 'speedLines 1s linear infinite';
        }
    }

    createDiscoveryEffect(panel) {
        const sparkle = panel.querySelector('.effect-sparkle');
        if (sparkle) {
            sparkle.style.animation = 'none';
            sparkle.offsetHeight;
            sparkle.style.animation = 'sparkleGlow 2s ease-in-out infinite';
        }
    }

    createResolutionEffect(panel) {
        const celebration = panel.querySelector('.effect-celebration');
        if (celebration) {
            celebration.style.animation = 'none';
            celebration.offsetHeight;
            celebration.style.animation = 'celebrationFloat 4s ease-in-out infinite';
        }
    }

    updateScrollParallax() {
        const scrollProgress = this.state.scrollY * this.config.scrollSpeed;
        
        // Apply different parallax speeds to different elements
        this.elements.characters.forEach((character, index) => {
            const speed = 0.2 + (index % 3) * 0.1;
            const offset = scrollProgress * speed;
            character.style.transform += ` translateY(${offset}px)`;
        });
        
        this.elements.speechBubbles.forEach((bubble, index) => {
            const speed = 0.1 + (index % 2) * 0.05;
            const offset = scrollProgress * speed;
            bubble.style.transform += ` translateY(${-offset}px)`;
        });
    }

    staggerCharacterAnimations() {
        this.elements.characters.forEach((character, index) => {
            const delay = index * 0.5;
            character.style.animationDelay = `${delay}s`;
        });
        
        this.elements.speechBubbles.forEach((bubble, index) => {
            const delay = index * 0.3;
            bubble.style.animationDelay = `${delay}s`;
        });
    }

    initializePanelEffects() {
        this.elements.panelEffects.forEach((effectContainer, index) => {
            const delay = index * 0.2;
            effectContainer.style.animationDelay = `${delay}s`;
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
        
        // Update any continuous animations here
        this.updateContinuousEffects();
        
        this.state.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateContinuousEffects() {
        // Add any effects that need continuous updates
        const time = performance.now() * 0.001;
        
        // Example: Subtle color shifts
        this.elements.comicPanels.forEach((panel, index) => {
            const hueShift = Math.sin(time + index) * 5;
            panel.style.filter = `hue-rotate(${hueShift}deg)`;
        });
    }

    startAutoProgress() {
        this.stopAutoProgress(); // Clear any existing timer
        
        this.state.autoProgressTimer = setInterval(() => {
            let nextPanel = this.state.currentPanel + 1;
            
            if (nextPanel > this.state.totalPanels) {
                if (this.config.loopAnimation) {
                    nextPanel = 1;
                } else {
                    this.stopAutoProgress();
                    return;
                }
            }
            
            this.navigateToPanel(nextPanel);
        }, this.config.autoProgressSpeed);
    }

    stopAutoProgress() {
        if (this.state.autoProgressTimer) {
            clearInterval(this.state.autoProgressTimer);
            this.state.autoProgressTimer = null;
        }
    }

    resetAutoProgress() {
        if (this.config.autoProgress) {
            this.stopAutoProgress();
            this.startAutoProgress();
        }
    }

    // Advanced features
    playFullStory() {
        // Play through all panels sequentially
        let currentPanel = 1;
        
        const playNext = () => {
            this.navigateToPanel(currentPanel);
            currentPanel++;
            
            if (currentPanel <= this.state.totalPanels) {
                setTimeout(playNext, this.config.autoProgressSpeed);
            }
        };
        
        playNext();
    }

    createCustomPanel(content) {
        // Create a new panel dynamically
        const panel = document.createElement('div');
        panel.className = 'comic-panel';
        panel.innerHTML = content;
        
        this.elements.comicStrip.appendChild(panel);
        this.elements.comicPanels.push(panel);
        this.state.totalPanels++;
        
        // Recalculate strip width
        this.elements.comicStrip.style.width = `${this.state.totalPanels * 20}%`;
    }

    setPanelContent(panelNumber, content) {
        const panel = this.elements.comicPanels[panelNumber - 1];
        if (panel) {
            const panelContent = panel.querySelector('.panel-content');
            if (panelContent) {
                panelContent.innerHTML = content;
            }
        }
    }

    // Panel transition effects
    createTransitionEffect(fromPanel, toPanel) {
        const direction = toPanel > fromPanel ? 1 : -1;
        
        // Create a custom transition animation
        this.elements.comicStrip.style.transition = `transform ${this.config.transitionDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        
        // Add special effects based on transition direction
        if (direction > 0) {
            this.createForwardTransition();
        } else {
            this.createBackwardTransition();
        }
    }

    createForwardTransition() {
        // Add slide-in effect from right
        this.elements.comicStrip.style.filter = 'brightness(1.1)';
        setTimeout(() => {
            this.elements.comicStrip.style.filter = 'brightness(1)';
        }, this.config.transitionDuration);
    }

    createBackwardTransition() {
        // Add slide-in effect from left
        this.elements.comicStrip.style.filter = 'contrast(1.1)';
        setTimeout(() => {
            this.elements.comicStrip.style.filter = 'contrast(1)';
        }, this.config.transitionDuration);
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            currentPanel: this.state.currentPanel,
            totalPanels: this.state.totalPanels,
            isAnimating: this.state.isAnimating,
            autoProgressActive: !!this.state.autoProgressTimer,
            scrollPosition: this.state.scrollY,
            lastScrollTime: this.state.lastScrollTime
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
        this.stopAutoProgress();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.boundMethods.handleScroll);
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        document.removeEventListener('navigateToPanel', this.boundMethods.handlePanelNavigation);
        
        // Reset styles
        this.elements.comicStrip.style.transform = '';
        this.elements.comicStrip.style.transition = '';
        this.elements.comicStrip.style.filter = '';
        
        this.elements.comicPanels.forEach(panel => {
            panel.classList.remove('active');
            panel.style.filter = '';
        });
        
        console.log('Comic Panel Background destroyed');
    }
}