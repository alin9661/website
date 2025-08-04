import { useCallback, useRef, useState, useEffect } from 'react';
import { 
  Particle, 
  ParticleSystem, 
  ParticleSystemConfig, 
  ParticleSystemState,
  TextSample,
  ParticleForce,
  ParticleExplosion,
  TextToParticleOptions,
  ParticlePhysicsOptions
} from '../types';

const defaultConfig: Required<ParticleSystemConfig> = {
  particleDensity: 300,
  dissolveSpeed: 1.5,
  reformSpeed: 1.2,
  particleLifetime: 8000,
  gravityStrength: 0.1,
  windForce: 0.05,
  colorVariation: 0.3,
  maxParticles: 5000
};

const defaultPhysicsOptions: ParticlePhysicsOptions = {
  gravity: 0.1,
  windForce: 0.05,
  damping: 0.98,
  attraction: 1.2,
  repulsion: 0.8,
  maxVelocity: 500
};

export const useParticleSystem = (
  config: ParticleSystemConfig = {},
  canvasRef: React.RefObject<HTMLCanvasElement>
) => {
  const mergedConfig = { ...defaultConfig, ...config };
  
  const [state, setState] = useState<ParticleSystemState>({
    isAnimating: false,
    canvasWidth: 0,
    canvasHeight: 0,
    devicePixelRatio: window.devicePixelRatio || 1,
    cycleActive: false,
    cycleTimeout: null,
    lastTime: 0,
    particleCount: 0,
    performance: {
      fps: 60,
      frameTime: 16.67,
      renderTime: 0
    }
  });

  const systemRef = useRef<ParticleSystem>({
    particles: [],
    forces: [],
    textSamples: new Map(),
    config: mergedConfig
  });

  const animationFrameRef = useRef<number>();
  const performanceRef = useRef({
    frameCount: 0,
    lastFPSUpdate: 0,
    renderStartTime: 0
  });

  // Generate particle color with variation
  const generateParticleColor = useCallback(() => {
    const hue = 180 + (Math.random() - 0.5) * mergedConfig.colorVariation * 60;
    const saturation = 70 + Math.random() * 30;
    const lightness = 60 + Math.random() * 30;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }, [mergedConfig.colorVariation]);

  // Generate unique particle ID
  const generateParticleId = useCallback(() => {
    return `particle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Sample text element to particles
  const sampleTextToParticles = useCallback((
    textElement: HTMLElement,
    options: Partial<TextToParticleOptions> = {}
  ): Particle[] => {
    const opts: TextToParticleOptions = {
      density: mergedConfig.particleDensity,
      fontSize: 16,
      fontFamily: 'Arial',
      fontWeight: '600',
      sampleStep: Math.max(1, Math.floor(400 / mergedConfig.particleDensity)),
      alphaThreshold: 128,
      ...options
    };

    // Create temporary canvas for text sampling
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return [];

    // Get text properties
    const rect = textElement.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(textElement);

    // Set canvas size with higher resolution
    tempCanvas.width = rect.width * 2;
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
    const particles: Particle[] = [];

    for (let y = 0; y < tempCanvas.height; y += opts.sampleStep) {
      for (let x = 0; x < tempCanvas.width; x += opts.sampleStep) {
        const index = (y * tempCanvas.width + x) * 4;
        const alpha = imageData.data[index + 3];

        if (alpha > opts.alphaThreshold) {
          particles.push({
            id: generateParticleId(),
            originalX: rect.left + (x / 2),
            originalY: rect.top + (y / 2),
            targetX: 0,
            targetY: 0,
            currentX: 0,
            currentY: 0,
            velocityX: 0,
            velocityY: 0,
            life: mergedConfig.particleLifetime,
            maxLife: mergedConfig.particleLifetime,
            color: generateParticleColor(),
            size: 1 + Math.random() * 2,
            alpha: 1,
            mass: 1 + Math.random() * 0.5,
            isReforming: false
          });
        }
      }
    }

    return particles;
  }, [mergedConfig, generateParticleColor, generateParticleId]);

  // Setup canvas rendering context
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const rect = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;

    // Set canvas size
    const width = rect.width * pixelRatio;
    const height = rect.height * pixelRatio;

    canvas.width = width;
    canvas.height = height;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.scale(pixelRatio, pixelRatio);
    ctx.globalCompositeOperation = 'screen';

    setState(prev => ({
      ...prev,
      canvasWidth: width,
      canvasHeight: height,
      devicePixelRatio: pixelRatio
    }));

    return true;
  }, [canvasRef]);

  // Apply physics to particles
  const applyPhysics = useCallback((
    particles: Particle[],
    deltaTime: number,
    options: Partial<ParticlePhysicsOptions> = {}
  ) => {
    const physics = { ...defaultPhysicsOptions, ...options };
    const dt = deltaTime * 0.001; // Convert to seconds

    return particles.filter(particle => {
      // Update life
      particle.life -= deltaTime;
      if (particle.life <= 0) return false;

      // Apply gravity
      particle.velocityY += physics.gravity * dt;

      // Apply wind force
      particle.velocityX += (Math.random() - 0.5) * physics.windForce * dt;

      // Apply reformation force if target is set
      if (particle.isReforming && (particle.targetX !== 0 || particle.targetY !== 0)) {
        const dx = particle.targetX - particle.currentX;
        const dy = particle.targetY - particle.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 5) {
          const force = physics.attraction * dt;
          particle.velocityX += (dx / distance) * force;
          particle.velocityY += (dy / distance) * force;
        }
      }

      // Apply forces from the system
      systemRef.current.forces.forEach(force => {
        const dx = force.x - particle.currentX;
        const dy = force.y - particle.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < force.radius && distance > 0) {
          const strength = force.strength * (1 - distance / force.radius);
          const forceX = (dx / distance) * strength * dt;
          const forceY = (dy / distance) * strength * dt;

          if (force.type === 'attract') {
            particle.velocityX += forceX;
            particle.velocityY += forceY;
          } else if (force.type === 'repel') {
            particle.velocityX -= forceX;
            particle.velocityY -= forceY;
          }
        }
      });

      // Update position
      particle.currentX += particle.velocityX * dt * 100;
      particle.currentY += particle.velocityY * dt * 100;

      // Apply damping
      particle.velocityX *= physics.damping;
      particle.velocityY *= physics.damping;

      // Clamp velocity
      const velocityMagnitude = Math.sqrt(
        particle.velocityX * particle.velocityX + 
        particle.velocityY * particle.velocityY
      );
      
      if (velocityMagnitude > physics.maxVelocity) {
        const scale = physics.maxVelocity / velocityMagnitude;
        particle.velocityX *= scale;
        particle.velocityY *= scale;
      }

      // Update alpha based on life
      particle.alpha = Math.max(0, particle.life / particle.maxLife);

      return true;
    });
  }, []);

  // Render particles to canvas
  const renderParticles = useCallback((particles: Particle[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    performanceRef.current.renderStartTime = performance.now();

    // Clear canvas
    ctx.clearRect(0, 0, state.canvasWidth / state.devicePixelRatio, state.canvasHeight / state.devicePixelRatio);

    // Render each particle
    particles.forEach(particle => {
      ctx.save();
      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = particle.color;

      ctx.beginPath();
      ctx.arc(particle.currentX, particle.currentY, particle.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // Update render performance
    const renderTime = performance.now() - performanceRef.current.renderStartTime;
    setState(prev => ({
      ...prev,
      performance: {
        ...prev.performance,
        renderTime
      }
    }));
  }, [canvasRef, state.canvasWidth, state.canvasHeight, state.devicePixelRatio]);

  // Main animation loop
  const animate = useCallback((currentTime: number = performance.now()) => {
    if (!state.isAnimating) return;

    const deltaTime = currentTime - state.lastTime;

    // Update FPS counter
    performanceRef.current.frameCount++;
    if (currentTime - performanceRef.current.lastFPSUpdate >= 1000) {
      const fps = performanceRef.current.frameCount;
      performanceRef.current.frameCount = 0;
      performanceRef.current.lastFPSUpdate = currentTime;

      setState(prev => ({
        ...prev,
        performance: {
          ...prev.performance,
          fps,
          frameTime: deltaTime
        }
      }));
    }

    // Update particles
    systemRef.current.particles = applyPhysics(systemRef.current.particles, deltaTime);

    // Render particles
    renderParticles(systemRef.current.particles);

    // Update state
    setState(prev => ({
      ...prev,
      lastTime: currentTime,
      particleCount: systemRef.current.particles.length
    }));

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [state.isAnimating, state.lastTime, applyPhysics, renderParticles]);

  // Start animation
  const startAnimation = useCallback(() => {
    if (state.isAnimating) return;

    setState(prev => ({
      ...prev,
      isAnimating: true,
      lastTime: performance.now()
    }));
  }, [state.isAnimating]);

  // Stop animation
  const stopAnimation = useCallback(() => {
    setState(prev => ({ ...prev, isAnimating: false }));

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }
  }, []);

  // Dissolve text element
  const dissolveText = useCallback((textElement: HTMLElement) => {
    const particles = sampleTextToParticles(textElement);
    
    // Set initial particle positions with slight randomization
    const dissolvedParticles = particles.map(particle => ({
      ...particle,
      currentX: particle.originalX + (Math.random() - 0.5) * 10,
      currentY: particle.originalY + (Math.random() - 0.5) * 10,
      velocityX: (Math.random() - 0.5) * mergedConfig.dissolveSpeed * 100,
      velocityY: (Math.random() - 0.5) * mergedConfig.dissolveSpeed * 50 - 50,
      isReforming: false
    }));

    // Add to particle system
    systemRef.current.particles.push(...dissolvedParticles);

    // Limit total particles
    if (systemRef.current.particles.length > mergedConfig.maxParticles) {
      systemRef.current.particles = systemRef.current.particles.slice(-mergedConfig.maxParticles);
    }

    // Store text sample for future reformation
    const textSample: TextSample = {
      particles: dissolvedParticles,
      element: textElement,
      rect: textElement.getBoundingClientRect(),
      text: textElement.textContent || textElement.innerText
    };

    systemRef.current.textSamples.set(textElement, textSample);
  }, [sampleTextToParticles, mergedConfig]);

  // Reform text element
  const reformText = useCallback((textElement: HTMLElement, newPosition?: { x: number; y: number }) => {
    const textSample = systemRef.current.textSamples.get(textElement);
    if (!textSample) return;

    // Calculate offset if new position provided
    let offsetX = 0;
    let offsetY = 0;

    if (newPosition) {
      offsetX = newPosition.x - textSample.rect.left;
      offsetY = newPosition.y - textSample.rect.top;
    }

    // Find active particles for this text
    const activeParticles = systemRef.current.particles.filter(particle =>
      textSample.particles.some(template =>
        Math.abs(particle.originalX - template.originalX) < 5 &&
        Math.abs(particle.originalY - template.originalY) < 5
      )
    );

    // Set reformation targets
    activeParticles.forEach(particle => {
      particle.targetX = particle.originalX + offsetX;
      particle.targetY = particle.originalY + offsetY;
      particle.isReforming = true;
      particle.life = Math.max(particle.life, 3000); // Extend life for reformation
    });
  }, []);

  // Create particle explosion
  const createParticleExplosion = useCallback((explosion: ParticleExplosion) => {
    const explosionParticles: Particle[] = [];

    for (let i = 0; i < explosion.particleCount; i++) {
      const angle = (i / explosion.particleCount) * Math.PI * 2;
      const speed = explosion.force + Math.random() * explosion.force;

      explosionParticles.push({
        id: generateParticleId(),
        originalX: explosion.x,
        originalY: explosion.y,
        targetX: 0,
        targetY: 0,
        currentX: explosion.x,
        currentY: explosion.y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: explosion.duration || 3000,
        maxLife: explosion.duration || 3000,
        color: explosion.color || generateParticleColor(),
        size: 1 + Math.random() * 3,
        alpha: 1,
        mass: 1,
        isReforming: false
      });
    }

    systemRef.current.particles.push(...explosionParticles);
  }, [generateParticleId, generateParticleColor]);

  // Clear all particles
  const clearParticles = useCallback(() => {
    systemRef.current.particles = [];
    systemRef.current.textSamples.clear();
    setState(prev => ({ ...prev, particleCount: 0 }));
  }, []);

  // Add force to system
  const addForce = useCallback((force: ParticleForce) => {
    systemRef.current.forces.push(force);
  }, []);

  // Remove force from system
  const removeForce = useCallback((forceId: string) => {
    systemRef.current.forces = systemRef.current.forces.filter(f => f.x !== Number(forceId));
  }, []);

  // Initialize on mount
  useEffect(() => {
    if (setupCanvas()) {
      startAnimation();
    }

    return () => {
      stopAnimation();
      if (state.cycleTimeout) {
        clearTimeout(state.cycleTimeout);
      }
    };
  }, []);

  // Start animation when state changes
  useEffect(() => {
    if (state.isAnimating && !animationFrameRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [state.isAnimating, animate]);

  return {
    // State
    particles: systemRef.current.particles,
    isAnimating: state.isAnimating,
    particleCount: state.particleCount,
    performance: state.performance,
    
    // Methods
    startAnimation,
    stopAnimation,
    dissolveText,
    reformText,
    createParticleExplosion,
    clearParticles,
    addForce,
    removeForce,
    setupCanvas,
    
    // Configuration
    updateConfig: (newConfig: Partial<ParticleSystemConfig>) => {
      Object.assign(systemRef.current.config, newConfig);
    }
  };
};