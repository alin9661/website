// Animation 03: Starfield Background Controller

class StarfieldBackground {
    constructor(config = {}) {
        this.config = {
            starCount: 800,
            starLayers: 3,
            starSizes: [0.5, 1, 1.5, 2],
            colors: ['#ffffff', '#b3d9ff', '#ffffcc', '#ffb3ba'],
            twinkleSpeed: 0.02,
            driftSpeed: 0.1,
            useWebGL: true,
            enableShootingStars: true,
            shootingStarInterval: 8000,
            mouseParallax: true,
            ...config
        };
        
        this.canvas = null;
        this.ctx = null;
        this.webglCanvas = null;
        this.gl = null;
        this.stars = [];
        this.shootingStars = [];
        this.animationId = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.time = 0;
        this.isWebGLSupported = false;
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.setupWebGL();
        this.setupEventListeners();
        this.generateStars();
        this.startAnimation();
        
        if (this.config.enableShootingStars) {
            this.startShootingStars();
        }
    }
    
    setupCanvas() {
        this.canvas = document.querySelector('.starfield-canvas');
        if (!this.canvas) {
            console.error('Starfield canvas not found');
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // Add loading state
        this.canvas.classList.add('loading');
        
        console.log('Starfield canvas initialized');
    }
    
    setupWebGL() {
        if (!this.config.useWebGL) return;
        
        this.webglCanvas = document.querySelector('.starfield-webgl');
        if (!this.webglCanvas) return;
        
        try {
            this.gl = this.webglCanvas.getContext('webgl') || this.webglCanvas.getContext('experimental-webgl');
            
            if (this.gl) {
                this.isWebGLSupported = true;
                document.body.classList.add('webgl-supported');
                this.setupWebGLShaders();
                this.resizeWebGLCanvas();
                console.log('WebGL starfield initialized');
            }
        } catch (e) {
            console.log('WebGL not supported, falling back to Canvas 2D');
        }
    }
    
    setupWebGLShaders() {
        // Vertex shader
        const vertexShaderSource = `
            attribute vec2 a_position;
            attribute float a_size;
            attribute vec3 a_color;
            attribute float a_alpha;
            
            uniform vec2 u_resolution;
            uniform float u_time;
            uniform vec2 u_mouse;
            
            varying vec3 v_color;
            varying float v_alpha;
            
            void main() {
                vec2 position = a_position;
                
                // Mouse parallax effect
                vec2 mouseOffset = (u_mouse - 0.5) * 50.0;
                position += mouseOffset * a_size * 0.1;
                
                // Twinkling effect
                float twinkle = sin(u_time * 0.002 + a_position.x * 0.01) * 0.5 + 0.5;
                
                vec2 clipSpace = ((position / u_resolution) * 2.0) - 1.0;
                gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
                gl_PointSize = a_size * (0.8 + twinkle * 0.4);
                
                v_color = a_color;
                v_alpha = a_alpha * (0.6 + twinkle * 0.4);
            }
        `;
        
        // Fragment shader
        const fragmentShaderSource = `
            precision mediump float;
            
            varying vec3 v_color;
            varying float v_alpha;
            
            void main() {
                vec2 coord = gl_PointCoord - vec2(0.5);
                float dist = length(coord);
                
                if (dist > 0.5) {
                    discard;
                }
                
                float alpha = v_alpha * (1.0 - dist * 2.0);
                gl_FragColor = vec4(v_color, alpha);
            }
        `;
        
        this.vertexShader = this.createShader(this.gl.VERTEX_SHADER, vertexShaderSource);
        this.fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fragmentShaderSource);
        this.program = this.createProgram(this.vertexShader, this.fragmentShader);
        
        // Get attribute and uniform locations
        this.positionLocation = this.gl.getAttribLocation(this.program, 'a_position');
        this.sizeLocation = this.gl.getAttribLocation(this.program, 'a_size');
        this.colorLocation = this.gl.getAttribLocation(this.program, 'a_color');
        this.alphaLocation = this.gl.getAttribLocation(this.program, 'a_alpha');
        
        this.resolutionLocation = this.gl.getUniformLocation(this.program, 'u_resolution');
        this.timeLocation = this.gl.getUniformLocation(this.program, 'u_time');
        this.mouseLocation = this.gl.getUniformLocation(this.program, 'u_mouse');
    }
    
    createShader(type, source) {
        const shader = this.gl.createShader(type);
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);
        
        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            console.error('Shader compilation error:', this.gl.getShaderInfoLog(shader));
            this.gl.deleteShader(shader);
            return null;
        }
        
        return shader;
    }
    
    createProgram(vertexShader, fragmentShader) {
        const program = this.gl.createProgram();
        this.gl.attachShader(program, vertexShader);
        this.gl.attachShader(program, fragmentShader);
        this.gl.linkProgram(program);
        
        if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
            console.error('Program linking error:', this.gl.getProgramInfoLog(program));
            this.gl.deleteProgram(program);
            return null;
        }
        
        return program;
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.handleResize());
        
        if (this.config.mouseParallax) {
            document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
            document.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        }
        
        // Visibility API for performance
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopAnimation();
            } else {
                this.startAnimation();
            }
        });
    }
    
    handleMouseMove(e) {
        this.mouseX = e.clientX / window.innerWidth;
        this.mouseY = e.clientY / window.innerHeight;
    }
    
    handleTouchMove(e) {
        if (e.touches.length > 0) {
            this.mouseX = e.touches[0].clientX / window.innerWidth;
            this.mouseY = e.touches[0].clientY / window.innerHeight;
        }
    }
    
    handleResize() {
        this.resizeCanvas();
        if (this.isWebGLSupported) {
            this.resizeWebGLCanvas();
        }
    }
    
    resizeCanvas() {
        if (!this.canvas) return;
        
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    resizeWebGLCanvas() {
        if (!this.webglCanvas || !this.gl) return;
        
        this.webglCanvas.width = window.innerWidth;
        this.webglCanvas.height = window.innerHeight;
        this.gl.viewport(0, 0, this.webglCanvas.width, this.webglCanvas.height);
    }
    
    generateStars() {
        this.stars = [];
        
        for (let i = 0; i < this.config.starCount; i++) {
            const star = {
                x: Math.random() * (window.innerWidth + 200) - 100,
                y: Math.random() * (window.innerHeight + 200) - 100,
                z: Math.random() * this.config.starLayers,
                size: this.config.starSizes[Math.floor(Math.random() * this.config.starSizes.length)],
                color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
                brightness: 0.3 + Math.random() * 0.7,
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.5 + Math.random() * 1.5,
                vx: (Math.random() - 0.5) * this.config.driftSpeed,
                vy: (Math.random() - 0.5) * this.config.driftSpeed
            };
            
            this.stars.push(star);
        }
        
        if (this.isWebGLSupported) {
            this.setupWebGLBuffers();
        }
        
        console.log(`Generated ${this.stars.length} stars`);
    }
    
    setupWebGLBuffers() {
        if (!this.gl || !this.program) return;
        
        // Prepare data arrays
        const positions = [];
        const sizes = [];
        const colors = [];
        const alphas = [];
        
        this.stars.forEach(star => {
            positions.push(star.x, star.y);
            sizes.push(star.size);
            
            // Convert hex color to RGB
            const rgb = this.hexToRgb(star.color);
            colors.push(rgb.r / 255, rgb.g / 255, rgb.b / 255);
            
            alphas.push(star.brightness);
        });
        
        // Create buffers
        this.positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(positions), this.gl.STATIC_DRAW);
        
        this.sizeBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.sizeBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(sizes), this.gl.STATIC_DRAW);
        
        this.colorBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.colorBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(colors), this.gl.STATIC_DRAW);
        
        this.alphaBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.alphaBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(alphas), this.gl.DYNAMIC_DRAW);
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 255, g: 255, b: 255 };
    }
    
    startAnimation() {
        if (this.animationId) return;
        
        this.animate();
        
        // Mark as loaded
        setTimeout(() => {
            if (this.canvas) {
                this.canvas.classList.remove('loading');
                this.canvas.classList.add('loaded');
            }
        }, 500);
    }
    
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    animate() {
        this.time = performance.now();
        
        if (this.isWebGLSupported) {
            this.renderWebGL();
        } else {
            this.renderCanvas();
        }
        
        this.updateStars();
        this.updateShootingStars();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    renderCanvas() {
        if (!this.ctx) return;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Render stars
        this.stars.forEach(star => {
            // Calculate twinkling
            const twinkle = Math.sin(this.time * 0.001 * star.twinkleSpeed + star.twinklePhase) * 0.5 + 0.5;
            const alpha = star.brightness * (0.6 + twinkle * 0.4);
            const size = star.size * (0.8 + twinkle * 0.4);
            
            // Parallax offset based on mouse
            let offsetX = 0;
            let offsetY = 0;
            if (this.config.mouseParallax) {
                const parallaxStrength = (star.z + 1) * 10;
                offsetX = (this.mouseX - 0.5) * parallaxStrength;
                offsetY = (this.mouseY - 0.5) * parallaxStrength;
            }
            
            // Render star
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = star.color;
            this.ctx.shadowColor = star.color;
            this.ctx.shadowBlur = size * 2;
            
            this.ctx.beginPath();
            this.ctx.arc(star.x + offsetX, star.y + offsetY, size, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Render shooting stars
        this.shootingStars.forEach(shootingStar => {
            this.renderShootingStar(shootingStar);
        });
    }
    
    renderWebGL() {
        if (!this.gl || !this.program) return;
        
        // Clear
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
        
        // Use program
        this.gl.useProgram(this.program);
        
        // Set uniforms
        this.gl.uniform2f(this.resolutionLocation, this.webglCanvas.width, this.webglCanvas.height);
        this.gl.uniform1f(this.timeLocation, this.time);
        this.gl.uniform2f(this.mouseLocation, this.mouseX, this.mouseY);
        
        // Set up attributes
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.enableVertexAttribArray(this.positionLocation);
        this.gl.vertexAttribPointer(this.positionLocation, 2, this.gl.FLOAT, false, 0, 0);
        
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.sizeBuffer);
        this.gl.enableVertexAttribArray(this.sizeLocation);
        this.gl.vertexAttribPointer(this.sizeLocation, 1, this.gl.FLOAT, false, 0, 0);
        
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.colorBuffer);
        this.gl.enableVertexAttribArray(this.colorLocation);
        this.gl.vertexAttribPointer(this.colorLocation, 3, this.gl.FLOAT, false, 0, 0);
        
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.alphaBuffer);
        this.gl.enableVertexAttribArray(this.alphaLocation);
        this.gl.vertexAttribPointer(this.alphaLocation, 1, this.gl.FLOAT, false, 0, 0);
        
        // Enable blending
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
        
        // Draw
        this.gl.drawArrays(this.gl.POINTS, 0, this.stars.length);
    }
    
    updateStars() {
        this.stars.forEach(star => {
            // Drift movement
            star.x += star.vx;
            star.y += star.vy;
            
            // Wrap around screen edges
            if (star.x < -100) star.x = window.innerWidth + 100;
            if (star.x > window.innerWidth + 100) star.x = -100;
            if (star.y < -100) star.y = window.innerHeight + 100;
            if (star.y > window.innerHeight + 100) star.y = -100;
        });
    }
    
    updateShootingStars() {
        // Update existing shooting stars
        this.shootingStars = this.shootingStars.filter(shootingStar => {
            shootingStar.x += shootingStar.vx;
            shootingStar.y += shootingStar.vy;
            shootingStar.life -= 0.02;
            
            return shootingStar.life > 0 &&
                   shootingStar.x < window.innerWidth + 200 &&
                   shootingStar.y < window.innerHeight + 200;
        });
    }
    
    renderShootingStar(shootingStar) {
        if (!this.ctx) return;
        
        this.ctx.save();
        this.ctx.globalAlpha = shootingStar.life;
        this.ctx.strokeStyle = 'white';
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = 'white';
        this.ctx.shadowBlur = 10;
        
        this.ctx.beginPath();
        this.ctx.moveTo(shootingStar.x, shootingStar.y);
        this.ctx.lineTo(shootingStar.x - shootingStar.vx * 5, shootingStar.y - shootingStar.vy * 5);
        this.ctx.stroke();
        
        this.ctx.restore();
    }
    
    startShootingStars() {
        setInterval(() => {
            if (Math.random() < 0.3) {
                this.createShootingStar();
            }
        }, this.config.shootingStarInterval);
    }
    
    createShootingStar() {
        const shootingStar = {
            x: Math.random() * window.innerWidth,
            y: -50,
            vx: (Math.random() - 0.5) * 10 + 5,
            vy: Math.random() * 5 + 8,
            life: 1
        };
        
        this.shootingStars.push(shootingStar);
    }
    
    destroy() {
        this.stopAnimation();
        
        // Clean up WebGL resources
        if (this.gl) {
            if (this.program) this.gl.deleteProgram(this.program);
            if (this.vertexShader) this.gl.deleteShader(this.vertexShader);
            if (this.fragmentShader) this.gl.deleteShader(this.fragmentShader);
        }
        
        // Remove event listeners
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('touchmove', this.handleTouchMove);
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new StarfieldBackground(config.background);
        })
        .catch(() => {
            // Fallback with default config
            console.log('Using default starfield configuration');
            new StarfieldBackground();
        });
});

// Export for external use
window.StarfieldBackground = StarfieldBackground;