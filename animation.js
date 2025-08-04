// Animation 07: Bouncing Characters Animation

class BouncingCharactersAnimation {
    constructor(config = {}) {
        this.config = {
            bounceTypes: ['bounce-1', 'bounce-2', 'bounce-3', 'bounce-4', 'bounce-5'],
            stochasticVariation: 0.5,
            clickBounceEnabled: true,
            hoverEffects: true,
            autoStart: true,
            ...config
        };
        
        this.elements = {
            bouncingTexts: [],
            characters: []
        };
        
        this.state = {
            isAnimating: false,
            animationFrame: null,
            characterStates: new Map()
        };
        
        this.boundMethods = {
            handleCharacterClick: this.handleCharacterClick.bind(this),
            handleVisibilityChange: this.handleVisibilityChange.bind(this)
        };
    }

    init() {
        this.findElements();
        this.setupCharacters();
        this.assignStochasticBounces();
        this.setupEventListeners();
        
        if (this.config.autoStart) {
            this.startAnimation();
        }
        
        console.log('Bouncing Characters Animation initialized');
    }

    findElements() {
        this.elements.bouncingTexts = Array.from(document.querySelectorAll('.bouncing-text, .bouncing-subtitle'));
        this.elements.characters = Array.from(document.querySelectorAll('.char'));
        
        if (this.elements.characters.length === 0) {
            console.warn('No character elements found');
            return false;
        }
        
        return true;
    }

    setupCharacters() {
        // If characters aren't already split, split them
        this.elements.bouncingTexts.forEach(textElement => {
            if (textElement.querySelector('.char') === null) {
                this.splitTextIntoCharacters(textElement);
            }
        });
        
        // Re-find characters after potential splitting
        this.elements.characters = Array.from(document.querySelectorAll('.char'));
        
        // Initialize character states
        this.elements.characters.forEach((char, index) => {
            this.state.characterStates.set(char, {
                index,
                isHovered: false,
                isClicked: false,
                bounceType: '',
                delay: 0
            });
        });
    }

    splitTextIntoCharacters(element) {
        const text = element.textContent;
        element.innerHTML = '';
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            
            if (char === ' ') {
                const space = document.createElement('span');
                space.className = 'space';
                space.textContent = ' ';
                element.appendChild(space);
            } else {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = char;
                element.appendChild(span);
            }
        }
    }

    assignStochasticBounces() {
        this.elements.characters.forEach((char, index) => {
            // Assign random bounce type
            const bounceType = this.config.bounceTypes[
                Math.floor(Math.random() * this.config.bounceTypes.length)
            ];
            
            // Calculate stochastic delay
            const baseDelay = index * 0.1; // Base sequential delay
            const randomVariation = (Math.random() - 0.5) * this.config.stochasticVariation;
            const delay = Math.max(0, baseDelay + randomVariation);
            
            // Apply bounce type and delay
            char.classList.add(bounceType);
            char.style.setProperty('--stochastic-delay', `${delay}s`);
            
            // Update character state
            const state = this.state.characterStates.get(char);
            if (state) {
                state.bounceType = bounceType;
                state.delay = delay;
            }
        });
    }

    setupEventListeners() {
        // Character click handlers
        if (this.config.clickBounceEnabled) {
            this.elements.characters.forEach(char => {
                char.addEventListener('click', this.boundMethods.handleCharacterClick);
                char.setAttribute('tabindex', '0'); // Make focusable
                char.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.handleCharacterClick({ target: char });
                    }
                });
            });
        }
        
        // Hover effects
        if (this.config.hoverEffects) {
            this.elements.characters.forEach(char => {
                char.addEventListener('mouseenter', () => {
                    this.handleCharacterHover(char, true);
                });
                
                char.addEventListener('mouseleave', () => {
                    this.handleCharacterHover(char, false);
                });
            });
        }
        
        // Visibility change for performance
        document.addEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Reduced motion support
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        prefersReducedMotion.addEventListener('change', (e) => {
            if (e.matches) {
                this.pauseAnimation();
            } else {
                this.startAnimation();
            }
        });
    }

    handleCharacterClick(event) {
        const char = event.target;
        const state = this.state.characterStates.get(char);
        
        if (!state || state.isClicked) return;
        
        // Add click bounce effect
        char.classList.add('clicked');
        state.isClicked = true;
        
        // Remove click effect after animation
        setTimeout(() => {
            char.classList.remove('clicked');
            state.isClicked = false;
        }, 600);
        
        // Create ripple effect to nearby characters
        this.createRippleEffect(char);
    }

    handleCharacterHover(char, isEntering) {
        const state = this.state.characterStates.get(char);
        if (!state) return;
        
        state.isHovered = isEntering;
        
        if (isEntering) {
            // Speed up animation on hover
            char.style.animationDuration = `calc(var(--bounce-duration) * 0.5)`;
        } else {
            // Reset animation speed
            char.style.animationDuration = '';
        }
    }

    createRippleEffect(clickedChar) {
        const clickedIndex = this.state.characterStates.get(clickedChar)?.index;
        if (clickedIndex === undefined) return;
        
        // Find nearby characters and trigger delayed bounces
        this.elements.characters.forEach((char, index) => {
            const distance = Math.abs(index - clickedIndex);
            
            if (distance > 0 && distance <= 3) {
                const delay = distance * 100; // 100ms per character distance
                
                setTimeout(() => {
                    char.classList.add('clicked');
                    setTimeout(() => {
                        char.classList.remove('clicked');
                    }, 600);
                }, delay);
            }
        });
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        
        this.state.isAnimating = true;
        
        // Enable all character animations
        this.elements.characters.forEach(char => {
            char.style.animationPlayState = 'running';
        });
    }

    pauseAnimation() {
        this.state.isAnimating = false;
        
        // Pause all character animations
        this.elements.characters.forEach(char => {
            char.style.animationPlayState = 'paused';
        });
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.pauseAnimation();
        } else if (!this.state.isAnimating) {
            this.startAnimation();
        }
    }

    // Advanced features
    shuffleBounceTypes() {
        this.elements.characters.forEach(char => {
            // Remove current bounce type
            this.config.bounceTypes.forEach(type => {
                char.classList.remove(type);
            });
        });
        
        // Reassign new bounce types
        this.assignStochasticBounces();
    }

    setGlobalBounceSpeed(multiplier) {
        const newDuration = `calc(${this.config.bounceTypes.length}s * ${multiplier})`;
        document.documentElement.style.setProperty('--bounce-duration', newDuration);
    }

    highlightWord(wordIndex) {
        let currentWordIndex = 0;
        let currentCharIndex = 0;
        
        this.elements.characters.forEach(char => {
            // Check if we're at a space (word boundary)
            if (char.textContent === ' ') {
                currentWordIndex++;
                currentCharIndex = 0;
            } else {
                if (currentWordIndex === wordIndex) {
                    char.style.color = '#ffd700';
                    char.style.textShadow = '0 0 20px rgba(255, 215, 0, 0.8)';
                    
                    // Remove highlight after 2 seconds
                    setTimeout(() => {
                        char.style.color = '';
                        char.style.textShadow = '';
                    }, 2000);
                }
                currentCharIndex++;
            }
        });
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            isAnimating: this.state.isAnimating,
            characterCount: this.elements.characters.length,
            activeAnimations: this.elements.characters.filter(char => 
                char.style.animationPlayState !== 'paused'
            ).length,
            bounceTypeDistribution: this.getBounceTypeDistribution()
        };
    }

    getBounceTypeDistribution() {
        const distribution = {};
        
        this.config.bounceTypes.forEach(type => {
            distribution[type] = 0;
        });
        
        this.elements.characters.forEach(char => {
            this.config.bounceTypes.forEach(type => {
                if (char.classList.contains(type)) {
                    distribution[type]++;
                }
            });
        });
        
        return distribution;
    }

    // Wave effect across all characters
    createWaveEffect(direction = 'left-to-right') {
        const delay = 50; // milliseconds between characters
        
        let characters = [...this.elements.characters];
        
        if (direction === 'right-to-left') {
            characters.reverse();
        } else if (direction === 'center-out') {
            const mid = Math.floor(characters.length / 2);
            const leftHalf = characters.slice(0, mid).reverse();
            const rightHalf = characters.slice(mid);
            characters = this.interleaveArrays(leftHalf, rightHalf);
        }
        
        characters.forEach((char, index) => {
            setTimeout(() => {
                char.classList.add('clicked');
                setTimeout(() => {
                    char.classList.remove('clicked');
                }, 600);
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

    destroy() {
        this.pauseAnimation();
        
        // Remove event listeners
        this.elements.characters.forEach(char => {
            char.removeEventListener('click', this.boundMethods.handleCharacterClick);
            char.removeAttribute('tabindex');
        });
        
        document.removeEventListener('visibilitychange', this.boundMethods.handleVisibilityChange);
        
        // Clear character states
        this.state.characterStates.clear();
        
        console.log('Bouncing Characters Animation destroyed');
    }
}