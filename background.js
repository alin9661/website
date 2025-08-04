// Animation 02: Layered Illustration Background Controller

class LayeredIllustrationBackground {
    constructor(config = {}) {
        this.config = {
            parallaxIntensity: 0.3,
            mouseParallax: true,
            scrollParallax: true,
            autoGenerate: false,
            shapeCount: 20,
            colorPalette: [
                'rgba(74, 144, 226, 0.3)',   // Blue
                'rgba(155, 89, 182, 0.3)',   // Purple
                'rgba(26, 188, 156, 0.3)',   // Teal
                'rgba(231, 76, 60, 0.3)',    // Red
                'rgba(241, 196, 15, 0.3)',   // Yellow
                'rgba(230, 126, 34, 0.3)',   // Orange
                'rgba(46, 204, 113, 0.3)',   // Green
                'rgba(52, 152, 219, 0.3)'    // Light Blue
            ],
            ...config
        };
        
        this.svg = null;
        this.layers = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.centerX = window.innerWidth / 2;
        this.centerY = window.innerHeight / 2;
        this.scrollY = 0;
        this.rafId = null;
        this.isAnimating = false;
        
        this.init();
    }
    
    init() {
        this.setupElements();
        
        if (this.config.autoGenerate) {
            this.generateShapes();
        }
        
        this.setupLayers();
        this.setupEventListeners();
        this.startAnimation();
        
        // Mark as loaded
        setTimeout(() => {
            if (this.svg) {
                this.svg.classList.remove('loading');
                this.svg.classList.add('loaded');
            }
        }, 100);
    }
    
    setupElements() {
        this.svg = document.querySelector('.background-svg');
        this.container = document.querySelector('.background-container');
        
        if (!this.svg) {
            console.warn('Background SVG element not found');
            return;
        }
        
        // Add loading class
        this.svg.classList.add('loading');
        
        // Enable mouse parallax attribute
        if (this.config.mouseParallax) {
            this.svg.dataset.mouseParallax = 'true';
        }
    }
    
    setupLayers() {
        this.layers = Array.from(this.svg.querySelectorAll('.layer'));
        
        this.layers.forEach((layer, index) => {
            const speed = parseFloat(layer.dataset.speed) || (0.2 + (index * 0.3));
            layer.dataset.speed = speed;
            layer.dataset.index = index;
            
            // Store initial transform
            const transform = window.getComputedStyle(layer).transform;
            layer.dataset.initialTransform = transform !== 'none' ? transform : '';
        });
        
        console.log(`Initialized ${this.layers.length} parallax layers`);
    }
    
    generateShapes() {
        // Auto-generate random shapes for each layer if needed
        const layerTypes = ['background', 'midground', 'foreground', 'accents'];
        
        layerTypes.forEach((type, layerIndex) => {
            const layer = this.svg.querySelector(`.layer-${type}`);
            if (!layer || layer.children.length > 0) return;
            
            const shapeCount = Math.floor(this.config.shapeCount / layerTypes.length);
            
            for (let i = 0; i < shapeCount; i++) {
                const shape = this.createRandomShape();
                layer.appendChild(shape);
            }
        });
    }
    
    createRandomShape() {
        const shapes = ['circle', 'rect', 'polygon'];
        const shapeType = shapes[Math.floor(Math.random() * shapes.length)];
        const color = this.config.colorPalette[Math.floor(Math.random() * this.config.colorPalette.length)];
        
        let shape;
        
        switch (shapeType) {
            case 'circle':
                shape = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                shape.setAttribute('cx', Math.random() * 1920);
                shape.setAttribute('cy', Math.random() * 1080);
                shape.setAttribute('r', 30 + Math.random() * 120);
                break;
                
            case 'rect':
                shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                shape.setAttribute('x', Math.random() * 1920);
                shape.setAttribute('y', Math.random() * 1080);
                shape.setAttribute('width', 50 + Math.random() * 150);
                shape.setAttribute('height', 50 + Math.random() * 150);
                shape.setAttribute('rx', 10 + Math.random() * 20);
                break;
                
            case 'polygon':
                shape = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
                const points = this.generatePolygonPoints();
                shape.setAttribute('points', points);
                break;
        }
        
        shape.setAttribute('fill', color);
        return shape;
    }
    
    generatePolygonPoints() {
        const centerX = Math.random() * 1920;
        const centerY = Math.random() * 1080;
        const radius = 50 + Math.random() * 100;
        const sides = 3 + Math.floor(Math.random() * 3);
        
        const points = [];
        for (let i = 0; i < sides; i++) {
            const angle = (i / sides) * Math.PI * 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            points.push(`${x},${y}`);
        }
        
        return points.join(' ');
    }
    
    setupEventListeners() {
        // Mouse movement parallax
        if (this.config.mouseParallax) {
            document.addEventListener('mousemove', this.handleMouseMove.bind(this));
            
            // Touch support for mobile
            document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        }
        
        // Scroll parallax
        if (this.config.scrollParallax) {
            window.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });
        }
        
        // Window resize
        window.addEventListener('resize', this.handleResize.bind(this));
        
        // Interactive mode toggle
        document.addEventListener('keydown', (e) => {
            if (e.key === 'i' && e.ctrlKey) {
                this.toggleInteractiveMode();
            }
        });
    }
    
    handleMouseMove(e) {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
    }
    
    handleTouchMove(e) {
        if (e.touches.length > 0) {
            this.mouseX = e.touches[0].clientX;
            this.mouseY = e.touches[0].clientY;
        }
    }
    
    handleScroll() {
        this.scrollY = window.pageYOffset;
    }
    
    handleResize() {
        this.centerX = window.innerWidth / 2;
        this.centerY = window.innerHeight / 2;
    }
    
    startAnimation() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.animate();
    }
    
    stopAnimation() {
        this.isAnimating = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }
    
    animate() {
        if (!this.isAnimating) return;
        
        this.updateParallax();
        this.rafId = requestAnimationFrame(() => this.animate());
    }
    
    updateParallax() {
        if (!this.svg || this.layers.length === 0) return;
        
        // Calculate offsets
        const mouseXOffset = (this.mouseX - this.centerX) / this.centerX;
        const mouseYOffset = (this.mouseY - this.centerY) / this.centerY;
        const scrollOffset = this.scrollY * 0.5;
        
        // Update each layer
        this.layers.forEach((layer) => {
            const speed = parseFloat(layer.dataset.speed) || 0.5;
            
            let transformX = 0;
            let transformY = 0;
            
            // Mouse parallax
            if (this.config.mouseParallax) {
                transformX = mouseXOffset * speed * this.config.parallaxIntensity * 50;
                transformY = mouseYOffset * speed * this.config.parallaxIntensity * 50;
            }
            
            // Scroll parallax
            if (this.config.scrollParallax) {
                transformY -= scrollOffset * speed * 0.3;
            }
            
            // Apply transform
            const baseTransform = layer.dataset.initialTransform || '';
            layer.style.transform = `${baseTransform} translate(${transformX}px, ${transformY}px)`;
        });
    }
    
    toggleInteractiveMode() {
        if (this.container) {
            this.container.classList.toggle('interactive');
            const isInteractive = this.container.classList.contains('interactive');
            console.log(`Interactive mode: ${isInteractive ? 'ON' : 'OFF'}`);
        }
    }
    
    // Public API methods
    setParallaxIntensity(intensity) {
        this.config.parallaxIntensity = Math.max(0, Math.min(1, intensity));
    }
    
    pause() {
        this.stopAnimation();
    }
    
    resume() {
        this.startAnimation();
    }
    
    reset() {
        this.layers.forEach((layer) => {
            layer.style.transform = layer.dataset.initialTransform || '';
        });
    }
    
    destroy() {
        this.stopAnimation();
        
        // Remove event listeners
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('touchmove', this.handleTouchMove);
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        
        // Reset transforms
        this.reset();
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new LayeredIllustrationBackground(config.background);
        })
        .catch(() => {
            // Fallback with default config
            console.log('Using default background configuration');
            new LayeredIllustrationBackground();
        });
});

// Export for external use
window.LayeredIllustrationBackground = LayeredIllustrationBackground;