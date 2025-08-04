import { useCallback, useRef, useState, useEffect } from 'react';
import { Particle, Performance10Config } from '../types';

interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  renderTime: number;
  particleCount: number;
  memoryUsage: number;
  gpuTime: number;
  cpuUsage: number;
}

interface QualitySettings {
  particleLimit: number;
  renderScale: number;
  useWebGL: boolean;
  enableBlending: boolean;
  enableShadows: boolean;
  enableTrails: boolean;
  cullingDistance: number;
  lodLevels: number[];
}

export const usePerformanceOptimization = (config: Performance10Config = {}) => {
  const metricsRef = useRef<PerformanceMetrics>({
    fps: 60,
    frameTime: 16.67,
    renderTime: 0,
    particleCount: 0,
    memoryUsage: 0,
    gpuTime: 0,
    cpuUsage: 0
  });

  const performanceRef = useRef({
    frameCount: 0,
    lastFPSUpdate: 0,
    frameTimeSamples: [] as number[],
    renderTimeSamples: [] as number[],
    lastFrameTime: 0,
    adaptiveQualityEnabled: config.adaptiveQuality ?? true,
    targetFPS: config.maxFPS ?? 60,
    qualityLevel: 1.0,
    isThrottling: false
  });

  const [qualitySettings, setQualitySettings] = useState<QualitySettings>({
    particleLimit: 5000,
    renderScale: 1.0,
    useWebGL: config.enableWebGL ?? false,
    enableBlending: true,
    enableShadows: true,
    enableTrails: false,
    cullingDistance: 1000,
    lodLevels: [1.0, 0.75, 0.5, 0.25]
  });

  // Frame rate monitoring
  const updateFrameMetrics = useCallback((currentTime: number) => {
    const frameTime = currentTime - performanceRef.current.lastFrameTime;
    performanceRef.current.lastFrameTime = currentTime;
    performanceRef.current.frameCount++;

    // Add to samples
    performanceRef.current.frameTimeSamples.push(frameTime);
    if (performanceRef.current.frameTimeSamples.length > 60) {
      performanceRef.current.frameTimeSamples.shift();
    }

    // Update FPS every second
    if (currentTime - performanceRef.current.lastFPSUpdate >= 1000) {
      const avgFrameTime = performanceRef.current.frameTimeSamples.reduce((a, b) => a + b, 0) / 
                          performanceRef.current.frameTimeSamples.length;
      
      const fps = Math.round(1000 / avgFrameTime);
      
      metricsRef.current.fps = fps;
      metricsRef.current.frameTime = avgFrameTime;
      
      performanceRef.current.frameCount = 0;
      performanceRef.current.lastFPSUpdate = currentTime;

      // Adaptive quality adjustment
      if (performanceRef.current.adaptiveQualityEnabled) {
        adjustQualityBasedOnPerformance(fps);
      }
    }
  }, []);

  // Adaptive quality adjustment
  const adjustQualityBasedOnPerformance = useCallback((currentFPS: number) => {
    const targetFPS = performanceRef.current.targetFPS;
    const fpsRatio = currentFPS / targetFPS;

    if (fpsRatio < 0.8 && performanceRef.current.qualityLevel > 0.25) {
      // Performance is poor, reduce quality
      performanceRef.current.qualityLevel = Math.max(0.25, performanceRef.current.qualityLevel - 0.1);
      
      setQualitySettings(prev => ({
        ...prev,
        particleLimit: Math.floor(prev.particleLimit * 0.9),
        renderScale: Math.max(0.5, prev.renderScale * 0.95),
        enableShadows: performanceRef.current.qualityLevel > 0.5,
        enableTrails: performanceRef.current.qualityLevel > 0.75
      }));

      performanceRef.current.isThrottling = true;
    } else if (fpsRatio > 1.1 && performanceRef.current.qualityLevel < 1.0 && performanceRef.current.isThrottling) {
      // Performance is good, can increase quality
      performanceRef.current.qualityLevel = Math.min(1.0, performanceRef.current.qualityLevel + 0.05);
      
      setQualitySettings(prev => ({
        ...prev,
        particleLimit: Math.min(5000, Math.floor(prev.particleLimit * 1.05)),
        renderScale: Math.min(1.0, prev.renderScale * 1.02),
        enableShadows: performanceRef.current.qualityLevel > 0.5,
        enableTrails: performanceRef.current.qualityLevel > 0.75
      }));

      if (performanceRef.current.qualityLevel >= 1.0) {
        performanceRef.current.isThrottling = false;
      }
    }
  }, []);

  // Particle culling based on distance and visibility
  const cullParticles = useCallback((
    particles: Particle[], 
    viewportWidth: number, 
    viewportHeight: number
  ): Particle[] => {
    const cullingDistance = qualitySettings.cullingDistance;
    const centerX = viewportWidth / 2;
    const centerY = viewportHeight / 2;

    return particles.filter(particle => {
      // Distance culling
      const dx = particle.currentX - centerX;
      const dy = particle.currentY - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > cullingDistance) return false;

      // Viewport culling with margin
      const margin = 100;
      if (particle.currentX < -margin || particle.currentX > viewportWidth + margin ||
          particle.currentY < -margin || particle.currentY > viewportHeight + margin) {
        return false;
      }

      // Alpha culling
      if (particle.alpha < 0.01) return false;

      return true;
    });
  }, [qualitySettings.cullingDistance]);

  // Level of detail for particles based on distance
  const applyLevelOfDetail = useCallback((particles: Particle[], centerX: number, centerY: number) => {
    const lodLevels = qualitySettings.lodLevels;
    const maxDistance = qualitySettings.cullingDistance;

    particles.forEach(particle => {
      const dx = particle.currentX - centerX;
      const dy = particle.currentY - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const normalizedDistance = distance / maxDistance;

      // Determine LOD level
      let lodLevel = 0;
      for (let i = 0; i < lodLevels.length; i++) {
        if (normalizedDistance <= (i + 1) / lodLevels.length) {
          lodLevel = i;
          break;
        }
      }

      // Apply LOD scaling
      particle.size *= lodLevels[lodLevel];
      
      // Reduce particle count at higher LOD levels
      if (lodLevel > 0 && Math.random() > lodLevels[lodLevel]) {
        particle.alpha = 0; // Mark for culling
      }
    });
  }, [qualitySettings.lodLevels, qualitySettings.cullingDistance]);

  // Memory usage estimation
  const estimateMemoryUsage = useCallback((particleCount: number): number => {
    // Rough estimation: each particle ~200 bytes (object overhead + properties)
    const particleMemory = particleCount * 200;
    
    // Canvas memory (RGBA * width * height)
    const canvasMemory = qualitySettings.renderScale * 
                        window.innerWidth * 
                        window.innerHeight * 4;
    
    return (particleMemory + canvasMemory) / (1024 * 1024); // Convert to MB
  }, [qualitySettings.renderScale]);

  // GPU performance monitoring (if WebGL is available)
  const measureGPUTime = useCallback((gl: WebGLRenderingContext | null): number => {
    if (!gl) return 0;

    // Use WebGL timer extension if available
    const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') || 
               gl.getExtension('EXT_disjoint_timer_query');
    
    if (ext) {
      // Implementation would require proper query object management
      // This is a simplified placeholder
      return 0;
    }

    return 0;
  }, []);

  // Render time measurement
  const measureRenderTime = useCallback((renderFn: () => void): number => {
    const startTime = performance.now();
    renderFn();
    const endTime = performance.now();
    
    const renderTime = endTime - startTime;
    performanceRef.current.renderTimeSamples.push(renderTime);
    
    if (performanceRef.current.renderTimeSamples.length > 30) {
      performanceRef.current.renderTimeSamples.shift();
    }

    const avgRenderTime = performanceRef.current.renderTimeSamples.reduce((a, b) => a + b, 0) / 
                         performanceRef.current.renderTimeSamples.length;
    
    metricsRef.current.renderTime = avgRenderTime;
    
    return renderTime;
  }, []);

  // Batch rendering for performance
  const batchRender = useCallback((
    particles: Particle[], 
    renderFn: (batch: Particle[]) => void,
    batchSize: number = 100
  ) => {
    for (let i = 0; i < particles.length; i += batchSize) {
      const batch = particles.slice(i, i + batchSize);
      renderFn(batch);
    }
  }, []);

  // Request frame with throttling
  const requestOptimizedFrame = useCallback((callback: (time: number) => void) => {
    const targetInterval = 1000 / performanceRef.current.targetFPS;
    
    if (performanceRef.current.isThrottling) {
      // Use setTimeout for throttling instead of RAF
      setTimeout(() => {
        callback(performance.now());
      }, targetInterval);
    } else {
      requestAnimationFrame(callback);
    }
  }, []);

  // Update metrics
  const updateMetrics = useCallback((particleCount: number) => {
    metricsRef.current.particleCount = particleCount;
    metricsRef.current.memoryUsage = estimateMemoryUsage(particleCount);
  }, [estimateMemoryUsage]);

  // Get performance recommendations
  const getPerformanceRecommendations = useCallback((): string[] => {
    const recommendations: string[] = [];
    const metrics = metricsRef.current;

    if (metrics.fps < 30) {
      recommendations.push("Consider reducing particle count");
      recommendations.push("Disable shadows and trails");
      recommendations.push("Lower render scale");
    }

    if (metrics.memoryUsage > 100) {
      recommendations.push("Memory usage is high - reduce particle lifetime");
    }

    if (metrics.renderTime > 16) {
      recommendations.push("Render time is too high - optimize draw calls");
    }

    if (!qualitySettings.useWebGL && metrics.particleCount > 1000) {
      recommendations.push("Consider enabling WebGL for better performance");
    }

    return recommendations;
  }, [qualitySettings.useWebGL]);

  // Quality preset application
  const applyQualityPreset = useCallback((preset: 'low' | 'medium' | 'high' | 'ultra') => {
    const presets = {
      low: {
        particleLimit: 500,
        renderScale: 0.5,
        useWebGL: false,
        enableBlending: false,
        enableShadows: false,
        enableTrails: false,
        cullingDistance: 500,
        lodLevels: [0.5, 0.25, 0.1]
      },
      medium: {
        particleLimit: 2000,
        renderScale: 0.75,
        useWebGL: true,
        enableBlending: true,
        enableShadows: false,
        enableTrails: false,
        cullingDistance: 750,
        lodLevels: [1.0, 0.75, 0.5, 0.25]
      },
      high: {
        particleLimit: 5000,
        renderScale: 1.0,
        useWebGL: true,
        enableBlending: true,
        enableShadows: true,
        enableTrails: false,
        cullingDistance: 1000,
        lodLevels: [1.0, 0.9, 0.75, 0.5]
      },
      ultra: {
        particleLimit: 10000,
        renderScale: 1.0,
        useWebGL: true,
        enableBlending: true,
        enableShadows: true,
        enableTrails: true,
        cullingDistance: 1500,
        lodLevels: [1.0, 1.0, 0.9, 0.75]
      }
    };

    setQualitySettings(presets[preset]);
    performanceRef.current.qualityLevel = preset === 'low' ? 0.25 : 
                                        preset === 'medium' ? 0.5 : 
                                        preset === 'high' ? 0.75 : 1.0;
  }, []);

  // Auto-detect optimal quality on mount
  useEffect(() => {
    const detectOptimalQuality = () => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      const hasWebGL = !!gl;
      
      // Basic device capability detection
      const isHighEnd = navigator.hardwareConcurrency >= 8 && hasWebGL;
      const isMidRange = navigator.hardwareConcurrency >= 4;
      const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      if (isMobile) {
        applyQualityPreset('low');
      } else if (isHighEnd) {
        applyQualityPreset('high');
      } else if (isMidRange) {
        applyQualityPreset('medium');
      } else {
        applyQualityPreset('low');
      }
    };

    detectOptimalQuality();
  }, [applyQualityPreset]);

  return {
    // Metrics
    metrics: metricsRef.current,
    qualitySettings,
    
    // Performance monitoring
    updateFrameMetrics,
    updateMetrics,
    measureRenderTime,
    measureGPUTime,
    
    // Optimization methods
    cullParticles,
    applyLevelOfDetail,
    batchRender,
    requestOptimizedFrame,
    
    // Quality management
    applyQualityPreset,
    adjustQualityBasedOnPerformance,
    getPerformanceRecommendations,
    
    // Settings
    setQualitySettings,
    isThrottling: performanceRef.current.isThrottling,
    qualityLevel: performanceRef.current.qualityLevel
  };
};