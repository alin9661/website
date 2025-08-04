// Animation 01: Scrambled Text Decode Logic

class ScrambledTextDecoder {
    constructor(config = {}) {
        this.config = {
            scrambleChars: '!@#$%^&*()[]{}|;:,.<>?~`',
            scrambleDuration: 2000,
            decodeDelay: 100,
            charDecodeTime: 300,
            ...config
        };
        
        this.originalTexts = new Map();
        this.isAnimating = false;
        
        this.init();
    }
    
    init() {
        // Store original text content
        const textElements = document.querySelectorAll('.scrambled-text, .scrambled-subtitle');
        textElements.forEach(element => {
            this.originalTexts.set(element, element.textContent);
        });
        
        // Start animation when page loads
        window.addEventListener('load', () => {
            setTimeout(() => this.startDecoding(), 500);
        });
        
        // Add interaction to restart animation
        document.addEventListener('click', () => {
            if (!this.isAnimating) {
                this.startDecoding();
            }
        });
    }
    
    startDecoding() {
        this.isAnimating = true;
        const titleElement = document.getElementById('scrambled-text');
        
        if (titleElement) {
            this.scrambleAndDecode(titleElement);
        }
    }
    
    scrambleAndDecode(element) {
        const originalText = this.originalTexts.get(element);
        if (!originalText) return;
        
        // Split text into characters and wrap in spans
        const chars = originalText.split('').map(char => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = char === ' ' ? '\u00A0' : char; // Non-breaking space
            return span;
        });
        
        element.innerHTML = '';
        chars.forEach(char => element.appendChild(char));
        
        // Start scrambling animation
        chars.forEach(char => {
            if (char.textContent.trim()) {
                char.classList.add('scrambling');
            }
        });
        
        // Scramble characters
        const scrambleInterval = setInterval(() => {
            chars.forEach(char => {
                if (char.classList.contains('scrambling')) {
                    const randomChar = this.config.scrambleChars[
                        Math.floor(Math.random() * this.config.scrambleChars.length)
                    ];
                    char.textContent = randomChar;
                }
            });
        }, 50);
        
        // Decode characters one by one
        setTimeout(() => {
            clearInterval(scrambleInterval);
            this.decodeCharacters(chars, originalText);
        }, this.config.scrambleDuration);
    }
    
    decodeCharacters(chars, originalText) {
        const originalChars = originalText.split('');
        
        chars.forEach((char, index) => {
            setTimeout(() => {
                if (char.classList.contains('scrambling')) {
                    char.classList.remove('scrambling');
                    char.classList.add('decoded');
                    char.textContent = originalChars[index] === ' ' ? '\u00A0' : originalChars[index];
                    
                    // Check if all characters are decoded
                    if (index === chars.length - 1) {
                        setTimeout(() => {
                            this.isAnimating = false;
                        }, this.config.charDecodeTime);
                    }
                }
            }, index * this.config.decodeDelay);
        });
    }
    
    // Public method to trigger animation
    restart() {
        if (!this.isAnimating) {
            this.startDecoding();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Load configuration
    fetch('./config.json')
        .then(response => response.json())
        .then(config => {
            new ScrambledTextDecoder(config.animation);
        })
        .catch(() => {
            // Fallback with default config
            new ScrambledTextDecoder();
        });
});

// Export for external use
window.ScrambledTextDecoder = ScrambledTextDecoder;