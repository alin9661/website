// Animation 10: Particle Dissolve Animation Controller

class ParticleDissolveAnimation {
    constructor(config = {}) {
        this.config = {
            particleDensity: 300,
            dissolveSpeed: 1.5,
            reformSpeed: 1.2,
            particleLifetime: 8000,
            gravityStrength: 0.1,
            windForce: 0.05,
            colorVariation: 0.3,
            maxParticles: 5000,
            ...config
        };
        
        this.elements = {
            canvas: null,
            dissolveTexts: [],
            controlButtons: [],
            sliders: {}
        };
        
        this.particles = [];
        this.textSamples = new Map();
        this.animationFrame = null;
        
        this.state = {
            isAnimating: false,
            canvasWidth: 0,
            canvasHeight: 0,
            devicePixelRatio: window.devicePixelRatio || 1,
            cycleActive: false,
            cycleTimeout: null,
            lastTime: 0
        };
        
        this.boundMethods = {
            animate: this.animate.bind(this),
            handleResize: this.throttle(this.handleResize.bind(this), 250),
            handleVisibilityChange: this.handleVisibilityChange.bind(this),
            handleControlClick: this.handleControlClick.bind(this),
            handleSliderChange: this.handleSliderChange.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupCanvas();
        this.sampleTextElements();
        this.setupEventListeners();
        this.startAnimation();
        
        console.log('Particle Dissolve Animation initialized');
    }

    findElements() {
        this.elements.canvas = document.getElementById('particle-canvas');
        this.elements.dissolveTexts = Array.from(document.querySelectorAll('.dissolve-text'));
        this.elements.controlButtons = Array.from(document.querySelectorAll('.control-button'));
        
        // Find sliders
        this.elements.sliders.hue = document.getElementById('hue-slider');
        this.elements.sliders.particleCount = document.getElementById('particle-count');
        
        if (!this.elements.canvas) {
            console.warn('Particle canvas not found');
            return false;
        }
        
        return true;
    }

    setupCanvas() {
        const canvas = this.elements.canvas;
        const rect = canvas.getBoundingClientRect();
        
        // Set canvas size with device pixel ratio
        this.state.canvasWidth = rect.width * this.state.devicePixelRatio;
        this.state.canvasHeight = rect.height * this.state.devicePixelRatio;
        
        canvas.width = this.state.canvasWidth;
        canvas.height = this.state.canvasHeight;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        // Get context and configure
        this.ctx = canvas.getContext('2d');
        this.ctx.scale(this.state.devicePixelRatio, this.state.devicePixelRatio);
        
        // Set rendering properties
        this.ctx.globalCompositeOperation = 'screen';
    }

    sampleTextElements() {
        this.elements.dissolveTexts.forEach((element, index) => {
            const sample = this.sampleTextToParticles(element);
            this.textSamples.set(element, sample);
        });
    }

    sampleTextToParticles(textElement) {
        // Create temporary canvas for text sampling
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        // Get text properties
        const rect = textElement.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(textElement);
        
        // Set canvas size
        tempCanvas.width = rect.width * 2; // Higher resolution for better sampling
        tempCanvas.height = rect.height * 2;
        
        // Configure context
        tempCtx.scale(2, 2);
        tempCtx.fillStyle = '#ffffff';
        tempCtx.font = `${computedStyle.fontWeight} ${parseFloat(computedStyle.fontSize)}px ${computedStyle.fontFamily}`;
        tempCtx.textAlign = 'left';
        tempCtx.textBaseline = 'top';
        
        // Draw text
        const text = textElement.textContent || textElement.innerText;
        tempCtx.fillText(text, 0, 0);
        
        // Sample pixels
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const particles = [];
        
        // Sample every nth pixel based on density
        const step = Math.max(1, Math.floor(400 / this.config.particleDensity));
        
        for (let y = 0; y < tempCanvas.height; y += step) {
            for (let x = 0; x < tempCanvas.width; x += step) {
                const index = (y * tempCanvas.width + x) * 4;
                const alpha = imageData.data[index + 3];
                
                if (alpha > 128) { // Pixel is part of text
                    particles.push({
                        originalX: rect.left + (x / 2),
                        originalY: rect.top + (y / 2),
                        targetX: 0, // Will be set during reformation
                        targetY: 0,
                        currentX: 0,
                        currentY: 0,
                        velocityX: 0,
                        velocityY: 0,
                        life: 1,
                        maxLife: this.config.particleLifetime,
                        color: this.generateParticleColor(),
                        size: 1 + Math.random() * 2
                    });
                }
            }
        }
        
        return particles;
    }

    generateParticleColor() {
        const hue = 180 + (Math.random() - 0.5) * this.config.colorVariation * 60;
        const saturation = 70 + Math.random() * 30;
        const lightness = 60 + Math.random() * 30;
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', this.boundMethods.handleResize);
        
        // Visibility change
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Control buttons
        this.elements.controlButtons.forEach(button => {
            button.addEventListener('click', this.boundMethods.handleControlClick);
        });
        
        // Sliders
        Object.values(this.elements.sliders).forEach(slider => {
            if (slider) {
                slider.addEventListener('input', this.boundMethods.handleSliderChange);
            }
        });
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
                this.clearParticles();
            } else {
                this.startAnimation();
            }
        });
    }

    handleControlClick(event) {
        const action = event.target.dataset.action;
        
        switch (action) {
            case 'dissolve':
                this.dissolveAllText();
                break;
            case 'reform':
                this.reformAllText();
                break;
            case 'cycle':
                this.toggleContinuousCycle();
                break;
            case 'colors':
                this.shiftColors();
                break;
        }
    }

    handleSliderChange(event) {
        const slider = event.target;
        
        if (slider === this.elements.sliders.hue) {
            this.updateBackgroundHue(slider.value);
        } else if (slider === this.elements.sliders.particleCount) {
            this.config.particleDensity = parseInt(slider.value);
            this.resampleAllText();
        }
    }

    handleResize() {
        this.setupCanvas();
        this.sampleTextElements();
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        
        this.state.isAnimating = true;
        this.state.lastTime = performance.now();
        this.animate();
    }

    pauseAnimation() {
        this.state.isAnimating = false;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }

    animate(currentTime = performance.now()) {
        if (!this.state.isAnimating) return;
        
        const deltaTime = currentTime - this.state.lastTime;
        this.state.lastTime = currentTime;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.state.canvasWidth / this.state.devicePixelRatio, this.state.canvasHeight / this.state.devicePixelRatio);
        
        // Update and render particles
        this.updateParticles(deltaTime);
        this.renderParticles();
        
        this.animationFrame = requestAnimationFrame(this.boundMethods.animate);
    }

    updateParticles(deltaTime) {
        const dt = deltaTime * 0.001; // Convert to seconds
        
        this.particles = this.particles.filter(particle => {
            // Update life
            particle.life -= dt * 1000;
            
            if (particle.life <= 0) {
                return false; // Remove dead particles
            }
            
            // Apply physics
            particle.velocityY += this.config.gravityStrength * dt;
            particle.velocityX += (Math.random() - 0.5) * this.config.windForce * dt;
            
            // Update position
            particle.currentX += particle.velocityX * dt * 100;
            particle.currentY += particle.velocityY * dt * 100;
            
            // Apply reformation force if target is set
            if (particle.targetX !== 0 || particle.targetY !== 0) {
                const dx = particle.targetX - particle.currentX;
                const dy = particle.targetY - particle.currentY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 5) {
                    const force = this.config.reformSpeed * dt;
                    particle.velocityX += (dx / distance) * force;
                    particle.velocityY += (dy / distance) * force;
                }
            }
            
            // Apply damping
            particle.velocityX *= 0.98;
            particle.velocityY *= 0.98;
            
            return true;
        });
    }

    renderParticles() {
        this.particles.forEach(particle => {
            const alpha = Math.max(0, particle.life / particle.maxLife);
            
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = particle.color;
            
            this.ctx.beginPath();
            this.ctx.arc(particle.currentX, particle.currentY, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
    }

    dissolveText(textElement) {
        const sample = this.textSamples.get(textElement);
        if (!sample) return;
        
        // Add CSS class for visual feedback
        textElement.classList.add('dissolving');
        textElement.classList.add('particle-source');
        
        // Create particles
        const newParticles = sample.map(template => ({
            ...template,
            currentX: template.originalX + (Math.random() - 0.5) * 10,
            currentY: template.originalY + (Math.random() - 0.5) * 10,
            velocityX: (Math.random() - 0.5) * this.config.dissolveSpeed * 100,
            velocityY: (Math.random() - 0.5) * this.config.dissolveSpeed * 50 - 50,
            life: this.config.particleLifetime,
            targetX: 0,
            targetY: 0
        }));
        
        // Add to particle system
        this.particles.push(...newParticles);
        
        // Limit total particles
        if (this.particles.length > this.config.maxParticles) {
            this.particles = this.particles.slice(-this.config.maxParticles);
        }
        
        // Update element state after delay
        setTimeout(() => {
            textElement.classList.remove('dissolving');
            textElement.classList.add('dissolved');
        }, 500);
        
        setTimeout(() => {
            textElement.classList.remove('particle-source');
        }, 1000);
    }

    reformText(textElement, newPosition = null) {
        const sample = this.textSamples.get(textElement);
        if (!sample) return;
        
        // Calculate new position if provided
        let offsetX = 0;
        let offsetY = 0;
        
        if (newPosition) {
            const rect = textElement.getBoundingClientRect();
            offsetX = newPosition.x - rect.left;
            offsetY = newPosition.y - rect.top;
        }
        
        // Find active particles for this text
        const textParticles = this.particles.filter(particle => {
            return sample.some(template => 
                Math.abs(particle.originalX - template.originalX) < 5 &&
                Math.abs(particle.originalY - template.originalY) < 5
            );
        });
        
        // Set reformation targets
        textParticles.forEach(particle => {
            particle.targetX = particle.originalX + offsetX;
            particle.targetY = particle.originalY + offsetY;
            particle.life = Math.max(particle.life, 3000); // Extend life for reformation
        });
        
        // Update CSS classes
        textElement.classList.remove('dissolved');
        textElement.classList.add('reforming');
        
        setTimeout(() => {
            textElement.classList.remove('reforming');
            textElement.classList.add('reformed');
        }, this.config.reformSpeed * 1000);
    }

    dissolveAllText() {
        this.elements.dissolveTexts.forEach((element, index) => {
            const delay = parseInt(element.dataset.dissolveDelay) || index * 100;
            setTimeout(() => {
                this.dissolveText(element);
            }, delay);
        });
    }

    reformAllText() {
        this.elements.dissolveTexts.forEach((element, index) => {
            const delay = parseInt(element.dataset.reformDelay) || index * 150;
            setTimeout(() => {
                this.reformText(element);
            }, delay);
        });
    }

    toggleContinuousCycle() {
        if (this.state.cycleActive) {
            this.stopContinuousCycle();
        } else {
            this.startContinuousCycle();
        }
    }

    startContinuousCycle() {
        this.state.cycleActive = true;
        
        const cycle = () => {
            if (!this.state.cycleActive) return;
            
            this.dissolveAllText();
            
            this.state.cycleTimeout = setTimeout(() => {
                if (this.state.cycleActive) {
                    this.reformAllText();
                    this.state.cycleTimeout = setTimeout(cycle, 8000);
                }
            }, 4000);
        };
        
        cycle();
        
        // Update button text
        const button = document.querySelector('[data-action="cycle"]');
        if (button) button.textContent = 'Stop Cycle';
    }

    stopContinuousCycle() {
        this.state.cycleActive = false;
        
        if (this.state.cycleTimeout) {
            clearTimeout(this.state.cycleTimeout);
            this.state.cycleTimeout = null;
        }
        
        // Update button text
        const button = document.querySelector('[data-action="cycle"]');
        if (button) button.textContent = 'Continuous Cycle';
    }

    shiftColors() {
        // Generate new colors for all particles
        this.particles.forEach(particle => {
            particle.color = this.generateParticleColor();
        });
        
        // Trigger background color shift
        const event = new CustomEvent('shiftColors');
        document.dispatchEvent(event);
    }

    updateBackgroundHue(hue) {
        document.documentElement.style.setProperty('--particle-color', `hsl(${hue}, 70%, 60%)`);
        
        // Update particle colors gradually
        this.particles.forEach(particle => {
            const saturation = 70 + Math.random() * 30;
            const lightness = 60 + Math.random() * 30;
            particle.color = `hsl(${hue + (Math.random() - 0.5) * 30}, ${saturation}%, ${lightness}%)`;
        });
    }

    resampleAllText() {
        this.sampleTextElements();
    }

    clearParticles() {
        this.particles = [];
    }

    // Advanced features
    createParticleExplosion(x, y, count = 50) {
        const explosionParticles = [];
        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 100 + Math.random() * 200;
            
            explosionParticles.push({
                originalX: x,
                originalY: y,
                targetX: 0,
                targetY: 0,
                currentX: x,
                currentY: y,
                velocityX: Math.cos(angle) * speed,
                velocityY: Math.sin(angle) * speed,
                life: 3000 + Math.random() * 2000,
                maxLife: 5000,
                color: this.generateParticleColor(),
                size: 1 + Math.random() * 3
            });
        }
        
        this.particles.push(...explosionParticles);
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            activeParticles: this.particles.length,
            isAnimating: this.state.isAnimating,
            canvasSize: `${this.state.canvasWidth}x${this.state.canvasHeight}`,
            devicePixelRatio: this.state.devicePixelRatio,
            cycleActive: this.state.cycleActive,
            textElementsSampled: this.textSamples.size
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
        this.stopContinuousCycle();
        
        // Remove event listeners
        window.removeEventListener('resize', this.boundMethods.handleResize);
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        this.elements.controlButtons.forEach(button => {
            button.removeEventListener('click', this.boundMethods.handleControlClick);
        });
        
        Object.values(this.elements.sliders).forEach(slider => {
            if (slider) {
                slider.removeEventListener('input', this.boundMethods.handleSliderChange);
            }
        });
        
        // Clear particles and samples
        this.clearParticles();
        this.textSamples.clear();
        
        // Reset element states
        this.elements.dissolveTexts.forEach(element => {
            element.classList.remove('dissolving', 'dissolved', 'reforming', 'reformed', 'particle-source');
        });
        
        console.log('Particle Dissolve Animation destroyed');
    }
}