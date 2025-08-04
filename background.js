// Video Parallax Background Controller

class VideoParallaxBackground {
    constructor(config = {}) {
        this.config = {
            videoSources: [
                './assets/background-video.mp4',
                './assets/background-video.webm'
            ],
            parallaxIntensity: 0.3,
            throttleDelay: 16, // ~60fps
            ...config
        };
        
        this.video = document.getElementById('bg-video');
        this.videoBackground = document.querySelector('.video-background');
        this.lastScrollY = 0;
        this.ticking = false;
        
        this.init();
    }
    
    init() {
        this.setupVideo();
        this.setupParallax();
        this.handleVisibility();
        this.handleResize();
    }
    
    setupVideo() {
        if (!this.video) return;
        
        // Add video sources
        this.config.videoSources.forEach((src, index) => {
            const source = document.createElement('source');
            source.src = src;
            
            // Determine type from extension
            if (src.includes('.mp4')) {
                source.type = 'video/mp4';
            } else if (src.includes('.webm')) {
                source.type = 'video/webm';
            }
            
            this.video.appendChild(source);
        });
        
        // Video event listeners
        this.video.addEventListener('loadeddata', () => {
            console.log('Video loaded successfully');
        });
        
        this.video.addEventListener('error', () => {
            console.warn('Video failed to load, falling back to gradient background');
            this.videoBackground.style.display = 'none';
        });
        
        // Ensure video plays on mobile (muted autoplay)
        this.video.muted = true;
        this.video.playsInline = true;
        
        // Try to play video
        const playPromise = this.video.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.warn('Video autoplay failed:', error);
            });
        }
    }
    
    setupParallax() {
        // Throttled scroll handler
        const handleScroll = () => {
            this.lastScrollY = window.pageYOffset;
            this.requestTick();
        };
        
        // Passive scroll listener for better performance
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Initial call
        this.updateParallax();
    }
    
    requestTick() {
        if (!this.ticking) {
            requestAnimationFrame(() => this.updateParallax());
            this.ticking = true;
        }
    }
    
    updateParallax() {
        if (!this.video || !this.videoBackground) {
            this.ticking = false;
            return;
        }
        
        // Calculate parallax offset
        const scrolled = this.lastScrollY;
        const rate = scrolled * -this.config.parallaxIntensity;
        
        // Apply transform using CSS custom property
        this.videoBackground.style.setProperty('--scroll-offset', `${rate}px`);
        
        // Add scrolled class for CSS transitions
        if (scrolled > 50) {
            this.videoBackground.classList.add('scrolled');
        } else {
            this.videoBackground.classList.remove('scrolled');
        }
        
        this.ticking = false;
    }
    
    handleVisibility() {
        // Pause video when tab is not visible to save resources
        document.addEventListener('visibilitychange', () => {
            if (!this.video) return;
            
            if (document.hidden) {
                this.video.pause();
            } else {
                const playPromise = this.video.play();
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.warn('Video play failed on visibility change:', error);
                    });
                }
            }
        });
    }
    
    handleResize() {
        // Recalculate video positioning on resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.updateParallax();
            }, 250);
        });
    }
    
    // Public methods
    play() {
        if (this.video) {
            return this.video.play();
        }
    }
    
    pause() {
        if (this.video) {
            this.video.pause();
        }
    }
    
    setParallaxIntensity(intensity) {
        this.config.parallaxIntensity = intensity;
        this.updateParallax();
    }
    
    destroy() {
        // Clean up event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('visibilitychange', this.handleVisibility);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new VideoParallaxBackground(config.background);
        })
        .catch(() => {
            // Fallback with default config
            new VideoParallaxBackground();
        });
});

// Export for external use
window.VideoParallaxBackground = VideoParallaxBackground;