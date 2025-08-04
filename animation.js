// Animation 03: Text Morphing Controller

class TextMorphingAnimator {
    constructor(config = {}) {
        this.config = {
            morphDuration: 2000,
            autoPlay: true,
            cycleInterval: 3000,
            easing: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
            fontSize: 120,
            fontFamily: 'Arial Black, sans-serif',
            letterSpacing: 20,
            ...config
        };
        
        this.svg = null;
        this.primaryPath = null;
        this.secondaryPath = null;
        this.phrases = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isMorphing = false;
        this.cycleTimeout = null;
        this.textPaths = new Map();
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.loadPhrases();
        this.setupControls();
        this.generateTextPaths();
        
        if (this.config.autoPlay) {
            this.start();
        }
    }
    
    setupElements() {
        this.svg = document.querySelector('.morphing-svg');
        this.primaryPath = document.querySelector('.morphing-text');
        this.secondaryPath = document.querySelector('.morphing-text-secondary');
        this.textQueue = document.querySelector('.text-queue .current-text');
        
        if (!this.svg || !this.primaryPath || !this.secondaryPath) {
            console.error('Required SVG elements not found');
            return;
        }
        
        // Add loading state
        this.svg.classList.add('loading');
        
        console.log('TextMorphingAnimator initialized');
    }
    
    loadPhrases() {
        const phrasesElement = document.querySelector('.text-phrases');
        if (phrasesElement) {
            try {
                this.phrases = JSON.parse(phrasesElement.dataset.phrases);
            } catch (e) {
                console.error('Failed to parse phrases:', e);
                this.phrases = ['INNOVATE', 'CREATE', 'EXPLORE'];
            }
        }
        
        console.log(`Loaded ${this.phrases.length} phrases for morphing`);
    }
    
    setupControls() {
        const playPauseBtn = document.querySelector('.play-pause-btn');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousPhrase());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextPhrase());
        }
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlayPause();
                    break;
                case 'ArrowLeft':
                    this.previousPhrase();
                    break;
                case 'ArrowRight':
                    this.nextPhrase();
                    break;
            }
        });
    }
    
    generateTextPaths() {
        // Pre-generate SVG paths for all phrases
        this.phrases.forEach((phrase, index) => {
            const path = this.textToPath(phrase);
            this.textPaths.set(index, path);
        });
        
        // Set initial text
        if (this.textPaths.size > 0) {
            const initialPath = this.textPaths.get(0);
            this.primaryPath.setAttribute('d', initialPath);
            this.updateAccessibleText(this.phrases[0]);
            
            // Mark as loaded
            setTimeout(() => {
                this.svg.classList.remove('loading');
                this.svg.classList.add('loaded');
            }, 100);
        }
    }
    
    textToPath(text) {
        // Create a temporary canvas to measure text and generate path
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set font properties
        ctx.font = `${this.config.fontSize}px ${this.config.fontFamily}`;
        
        // Measure text
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = this.config.fontSize;
        
        // Center position in viewBox (1000x300)
        const startX = (1000 - textWidth) / 2;
        const startY = (300 + textHeight / 2) / 2;
        
        // Generate SVG path data for text
        // This is a simplified version - in production, you'd use a proper text-to-path library
        let pathData = '';
        let currentX = startX;
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const charWidth = ctx.measureText(char).width;
            
            // Create a simple rectangular path for each character
            // In a real implementation, you'd use actual font outlines
            pathData += this.generateCharacterPath(char, currentX, startY, charWidth, textHeight);
            
            currentX += charWidth + this.config.letterSpacing;
        }
        
        return pathData;
    }
    
    generateCharacterPath(char, x, y, width, height) {
        // This is a placeholder - in production, use a proper font-to-path converter
        // For now, we'll create artistic representations of characters
        
        const paths = {
            'I': `M ${x + width/3} ${y - height/2} L ${x + 2*width/3} ${y - height/2} L ${x + 2*width/3} ${y + height/2} L ${x + width/3} ${y + height/2} Z`,
            'N': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width} ${y + height/2} L ${x + width} ${y - height/2}`,
            'O': `M ${x + width/2} ${y - height/2} A ${width/2} ${height/2} 0 1 1 ${x + width/2} ${y + height/2} A ${width/2} ${height/2} 0 1 1 ${x + width/2} ${y - height/2} Z`,
            'V': `M ${x} ${y - height/2} L ${x + width/2} ${y + height/2} L ${x + width} ${y - height/2}`,
            'A': `M ${x} ${y + height/2} L ${x + width/2} ${y - height/2} L ${x + width} ${y + height/2} M ${x + width/4} ${y} L ${x + 3*width/4} ${y}`,
            'T': `M ${x} ${y - height/2} L ${x + width} ${y - height/2} M ${x + width/2} ${y - height/2} L ${x + width/2} ${y + height/2}`,
            'E': `M ${x + width} ${y - height/2} L ${x} ${y - height/2} L ${x} ${y + height/2} L ${x + width} ${y + height/2} M ${x} ${y} L ${x + width*0.8} ${y}`,
            'X': `M ${x} ${y - height/2} L ${x + width} ${y + height/2} M ${x + width} ${y - height/2} L ${x} ${y + height/2}`,
            'P': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width*0.7} ${y - height/2} A ${width*0.3} ${height*0.25} 0 0 1 ${x + width*0.7} ${y} L ${x} ${y}`,
            'L': `M ${x} ${y - height/2} L ${x} ${y + height/2} L ${x + width} ${y + height/2}`,
            'R': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width*0.7} ${y - height/2} A ${width*0.3} ${height*0.25} 0 0 1 ${x + width*0.7} ${y} L ${x} ${y} L ${x + width} ${y + height/2}`,
            'C': `M ${x + width} ${y - height/3} A ${width/2} ${height/2} 0 1 0 ${x + width} ${y + height/3}`,
            'D': `M ${x} ${y - height/2} L ${x} ${y + height/2} L ${x + width*0.6} ${y + height/2} A ${width*0.4} ${height/2} 0 0 0 ${x + width*0.6} ${y - height/2} L ${x} ${y - height/2} Z`,
            'S': `M ${x + width} ${y - height/3} A ${width/2} ${height/6} 0 0 0 ${x} ${y - height/3} A ${width/2} ${height/6} 0 0 1 ${x} ${y + height/3} A ${width/2} ${height/6} 0 0 0 ${x + width} ${y + height/3}`,
            'G': `M ${x + width} ${y - height/3} A ${width/2} ${height/2} 0 1 0 ${x + width} ${y} L ${x + width/2} ${y} L ${x + width/2} ${y + height/3} A ${width/2} ${height/3} 0 0 0 ${x + width} ${y + height/3}`,
            'M': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width/2} ${y} L ${x + width} ${y - height/2} L ${x + width} ${y + height/2}`,
            'F': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width} ${y - height/2} M ${x} ${y} L ${x + width*0.8} ${y}`,
            'H': `M ${x} ${y - height/2} L ${x} ${y + height/2} M ${x + width} ${y - height/2} L ${x + width} ${y + height/2} M ${x} ${y} L ${x + width} ${y}`,
            'K': `M ${x} ${y - height/2} L ${x} ${y + height/2} M ${x + width} ${y - height/2} L ${x} ${y} L ${x + width} ${y + height/2}`,
            'U': `M ${x} ${y - height/2} L ${x} ${y + height/3} A ${width/2} ${height/3} 0 0 0 ${x + width} ${y + height/3} L ${x + width} ${y - height/2}`,
            'W': `M ${x} ${y - height/2} L ${x + width/4} ${y + height/2} L ${x + width/2} ${y} L ${x + 3*width/4} ${y + height/2} L ${x + width} ${y - height/2}`,
            'Y': `M ${x} ${y - height/2} L ${x + width/2} ${y} L ${x + width} ${y - height/2} M ${x + width/2} ${y} L ${x + width/2} ${y + height/2}`,
            'Z': `M ${x} ${y - height/2} L ${x + width} ${y - height/2} L ${x} ${y + height/2} L ${x + width} ${y + height/2}`,
            'B': `M ${x} ${y + height/2} L ${x} ${y - height/2} L ${x + width*0.7} ${y - height/2} A ${width*0.3} ${height*0.2} 0 0 1 ${x + width*0.7} ${y - height*0.1} L ${x} ${y - height*0.1} M ${x} ${y - height*0.1} L ${x + width*0.7} ${y - height*0.1} A ${width*0.3} ${height*0.3} 0 0 1 ${x + width*0.7} ${y + height/2} L ${x} ${y + height/2}`,
            'J': `M ${x} ${y - height/2} L ${x + width} ${y - height/2} M ${x + width/2} ${y - height/2} L ${x + width/2} ${y + height/3} A ${width/4} ${height/6} 0 0 1 ${x + width/4} ${y + height/2} A ${width/4} ${height/6} 0 0 1 ${x} ${y + height/3}`,
            'Q': `M ${x + width/2} ${y - height/2} A ${width/2} ${height/2} 0 1 1 ${x + width/2} ${y + height/2} A ${width/2} ${height/2} 0 1 1 ${x + width/2} ${y - height/2} M ${x + width*0.6} ${y + height/3} L ${x + width} ${y + height/2}`
        };
        
        // Return the path for the character, or a default rectangle if not found
        return paths[char] || `M ${x} ${y - height/2} L ${x + width} ${y - height/2} L ${x + width} ${y + height/2} L ${x} ${y + height/2} Z `;
    }
    
    morphToPhrase(index) {
        if (this.isMorphing || !this.textPaths.has(index)) return;
        
        this.isMorphing = true;
        const targetPath = this.textPaths.get(index);
        const targetPhrase = this.phrases[index];
        
        // Add morphing class
        this.primaryPath.classList.add('morphing');
        this.secondaryPath.classList.add('morphing');
        
        // Use GSAP-like interpolation (simplified version)
        this.interpolatePath(this.primaryPath.getAttribute('d'), targetPath, (interpolatedPath, progress) => {
            this.primaryPath.setAttribute('d', interpolatedPath);
            
            // Cross-fade effect
            this.primaryPath.style.opacity = 1 - progress * 0.3;
            this.secondaryPath.style.opacity = progress * 0.3;
        });
        
        // Update accessible text
        this.updateAccessibleText(targetPhrase);
        
        // Clean up after animation
        setTimeout(() => {
            this.primaryPath.classList.remove('morphing');
            this.secondaryPath.classList.remove('morphing');
            this.primaryPath.setAttribute('d', targetPath);
            this.primaryPath.style.opacity = 1;
            this.secondaryPath.style.opacity = 0;
            this.isMorphing = false;
        }, this.config.morphDuration);
    }
    
    interpolatePath(fromPath, toPath, callback) {
        const startTime = performance.now();
        const duration = this.config.morphDuration;
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Simple linear interpolation for demo
            // In production, use a proper SVG path interpolation library
            const easedProgress = this.easeInOut(progress);
            callback(toPath, easedProgress);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
    
    updateAccessibleText(text) {
        if (this.textQueue) {
            this.textQueue.textContent = text;
        }
    }
    
    start() {
        this.isPlaying = true;
        this.updatePlayPauseButton();
        this.scheduleNextMorph();
    }
    
    stop() {
        this.isPlaying = false;
        this.updatePlayPauseButton();
        if (this.cycleTimeout) {
            clearTimeout(this.cycleTimeout);
            this.cycleTimeout = null;
        }
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
    }
    
    updatePlayPauseButton() {
        const playIcon = document.querySelector('.play-icon');
        const pauseIcon = document.querySelector('.pause-icon');
        
        if (playIcon && pauseIcon) {
            if (this.isPlaying) {
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
            } else {
                playIcon.style.display = 'block';
                pauseIcon.style.display = 'none';
            }
        }
    }
    
    nextPhrase() {
        this.stop();
        this.currentIndex = (this.currentIndex + 1) % this.phrases.length;
        this.morphToPhrase(this.currentIndex);
    }
    
    previousPhrase() {
        this.stop();
        this.currentIndex = (this.currentIndex - 1 + this.phrases.length) % this.phrases.length;
        this.morphToPhrase(this.currentIndex);
    }
    
    scheduleNextMorph() {
        if (!this.isPlaying) return;
        
        this.cycleTimeout = setTimeout(() => {
            this.currentIndex = (this.currentIndex + 1) % this.phrases.length;
            this.morphToPhrase(this.currentIndex);
            
            // Schedule next morph after animation completes
            setTimeout(() => {
                this.scheduleNextMorph();
            }, this.config.morphDuration);
        }, this.config.cycleInterval);
    }
    
    destroy() {
        this.stop();
        // Remove event listeners and clean up
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new TextMorphingAnimator(config.animation);
        })
        .catch(() => {
            // Fallback with default config
            console.log('Using default configuration');
            new TextMorphingAnimator();
        });
});

// Export for external use
window.TextMorphingAnimator = TextMorphingAnimator;