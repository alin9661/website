'use client';

import React, { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import { StarfieldConfig, Star, ShootingStar, WebGLBuffers, WebGLProgram } from './types';
import styles from './StarfieldBackground.module.css';

interface StarfieldBackgroundProps {
  config?: StarfieldConfig;
  className?: string;
}

const defaultConfig: StarfieldConfig = {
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
  nebulaEnabled: true,
  nebulaColors: [
    'rgba(138, 43, 226, 0.1)',
    'rgba(30, 144, 255, 0.1)',
    'rgba(255, 255, 255, 0.02)'
  ],
  nebulaRotationSpeed: 60
};

const StarfieldBackground: React.FC<StarfieldBackgroundProps> = ({
  config = {},
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const shootingStarIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const [stars, setStars] = useState<Star[]>([]);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isWebGLSupported, setIsWebGLSupported] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const webglProgramRef = useRef<WebGLProgram>({
    program: null,
    vertexShader: null,
    fragmentShader: null,
    locations: {
      position: -1,
      size: -1,
      color: -1,
      alpha: -1,
      resolution: null,
      time: null,
      mouse: null
    }
  });
  
  const webglBuffersRef = useRef<WebGLBuffers>({
    position: null,
    size: null,
    color: null,
    alpha: null
  });
  
  const timeRef = useRef(0);
  
  const starfieldConfig = useMemo(() => ({ ...defaultConfig, ...config }), [config]);

  // WebGL Shader Sources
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

  // Utility functions
  const hexToRgb = useCallback((hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  }, []);

  // WebGL helper functions
  const createShader = useCallback((gl: WebGLRenderingContext, type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    
    return shader;
  }, []);

  const createProgram = useCallback((gl: WebGLRenderingContext, vertexShader: WebGLShader, fragmentShader: WebGLShader) => {
    const program = gl.createProgram();
    if (!program) return null;
    
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    
    return program;
  }, []);

  // Setup WebGL
  const setupWebGL = useCallback(() => {
    if (!starfieldConfig.useWebGL || !webglCanvasRef.current) return;
    
    try {
      const gl = webglCanvasRef.current.getContext('webgl') || 
                  webglCanvasRef.current.getContext('experimental-webgl');
      
      if (!gl) return;
      
      glRef.current = gl;
      
      const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
      const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
      
      if (!vertexShader || !fragmentShader) return;
      
      const program = createProgram(gl, vertexShader, fragmentShader);
      if (!program) return;
      
      webglProgramRef.current = {
        program,
        vertexShader,
        fragmentShader,
        locations: {
          position: gl.getAttribLocation(program, 'a_position'),
          size: gl.getAttribLocation(program, 'a_size'),
          color: gl.getAttribLocation(program, 'a_color'),
          alpha: gl.getAttribLocation(program, 'a_alpha'),
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          time: gl.getUniformLocation(program, 'u_time'),
          mouse: gl.getUniformLocation(program, 'u_mouse')
        }
      };
      
      setIsWebGLSupported(true);
      console.log('WebGL starfield initialized');
    } catch {
      console.log('WebGL not supported, falling back to Canvas 2D');
    }
  }, [starfieldConfig.useWebGL, createShader, createProgram, vertexShaderSource, fragmentShaderSource]);

  // Generate stars
  const generateStars = useCallback(() => {
    const newStars: Star[] = [];
    
    for (let i = 0; i < starfieldConfig.starCount!; i++) {
      const star: Star = {
        x: Math.random() * (window.innerWidth + 200) - 100,
        y: Math.random() * (window.innerHeight + 200) - 100,
        z: Math.random() * starfieldConfig.starLayers!,
        size: starfieldConfig.starSizes![Math.floor(Math.random() * starfieldConfig.starSizes!.length)],
        color: starfieldConfig.colors![Math.floor(Math.random() * starfieldConfig.colors!.length)],
        brightness: 0.3 + Math.random() * 0.7,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.5 + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * starfieldConfig.driftSpeed!,
        vy: (Math.random() - 0.5) * starfieldConfig.driftSpeed!
      };
      
      newStars.push(star);
    }
    
    setStars(newStars);
    console.log(`Generated ${newStars.length} stars`);
  }, [starfieldConfig]);

  // Setup WebGL buffers
  const setupWebGLBuffers = useCallback((starsData: Star[]) => {
    const gl = glRef.current;
    if (!gl || !webglProgramRef.current.program) return;
    
    const positions: number[] = [];
    const sizes: number[] = [];
    const colors: number[] = [];
    const alphas: number[] = [];
    
    starsData.forEach(star => {
      positions.push(star.x, star.y);
      sizes.push(star.size);
      
      const rgb = hexToRgb(star.color);
      colors.push(rgb.r / 255, rgb.g / 255, rgb.b / 255);
      
      alphas.push(star.brightness);
    });
    
    // Create buffers
    webglBuffersRef.current = {
      position: gl.createBuffer(),
      size: gl.createBuffer(),
      color: gl.createBuffer(),
      alpha: gl.createBuffer()
    };
    
    // Position buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.position);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    
    // Size buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.size);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sizes), gl.STATIC_DRAW);
    
    // Color buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.color);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
    
    // Alpha buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.alpha);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(alphas), gl.DYNAMIC_DRAW);
  }, [hexToRgb]);

  // Create shooting star
  const createShootingStar = useCallback(() => {
    const shootingStar: ShootingStar = {
      x: Math.random() * window.innerWidth,
      y: -50,
      vx: (Math.random() - 0.5) * 10 + 5,
      vy: Math.random() * 5 + 8,
      life: 1
    };
    
    setShootingStars(prev => [...prev, shootingStar]);
  }, []);

  // Update stars
  const updateStars = useCallback(() => {
    setStars(prevStars => 
      prevStars.map(star => ({
        ...star,
        x: star.x + star.vx,
        y: star.y + star.vy
      })).map(star => ({
        ...star,
        x: star.x < -100 ? window.innerWidth + 100 : 
           star.x > window.innerWidth + 100 ? -100 : star.x,
        y: star.y < -100 ? window.innerHeight + 100 : 
           star.y > window.innerHeight + 100 ? -100 : star.y
      }))
    );
  }, []);

  // Update shooting stars
  const updateShootingStars = useCallback(() => {
    setShootingStars(prevShootingStars => 
      prevShootingStars
        .map(shootingStar => ({
          ...shootingStar,
          x: shootingStar.x + shootingStar.vx,
          y: shootingStar.y + shootingStar.vy,
          life: shootingStar.life - 0.02
        }))
        .filter(shootingStar => 
          shootingStar.life > 0 &&
          shootingStar.x < window.innerWidth + 200 &&
          shootingStar.y < window.innerHeight + 200
        )
    );
  }, []);

  // Render canvas
  const renderCanvas = useCallback(() => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Render stars
    stars.forEach(star => {
      const twinkle = Math.sin(timeRef.current * 0.001 * star.twinkleSpeed + star.twinklePhase) * 0.5 + 0.5;
      const alpha = star.brightness * (0.6 + twinkle * 0.4);
      const size = star.size * (0.8 + twinkle * 0.4);
      
      let offsetX = 0;
      let offsetY = 0;
      if (starfieldConfig.mouseParallax) {
        const parallaxStrength = (star.z + 1) * 10;
        offsetX = (mousePosition.x - 0.5) * parallaxStrength;
        offsetY = (mousePosition.y - 0.5) * parallaxStrength;
      }
      
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.shadowColor = star.color;
      ctx.shadowBlur = size * 2;
      
      ctx.beginPath();
      ctx.arc(star.x + offsetX, star.y + offsetY, size, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });
    
    // Render shooting stars
    shootingStars.forEach(shootingStar => {
      ctx.save();
      ctx.globalAlpha = shootingStar.life;
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'white';
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(shootingStar.x - shootingStar.vx * 5, shootingStar.y - shootingStar.vy * 5);
      ctx.stroke();
      
      ctx.restore();
    });
  }, [stars, shootingStars, mousePosition, starfieldConfig.mouseParallax]);

  // Render WebGL
  const renderWebGL = useCallback(() => {
    const gl = glRef.current;
    const program = webglProgramRef.current.program;
    const canvas = webglCanvasRef.current;
    
    if (!gl || !program || !canvas) return;
    
    // Clear
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // Use program
    gl.useProgram(program);
    
    // Set uniforms
    gl.uniform2f(webglProgramRef.current.locations.resolution, canvas.width, canvas.height);
    gl.uniform1f(webglProgramRef.current.locations.time, timeRef.current);
    gl.uniform2f(webglProgramRef.current.locations.mouse, mousePosition.x, mousePosition.y);
    
    // Set up attributes
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.position);
    gl.enableVertexAttribArray(webglProgramRef.current.locations.position);
    gl.vertexAttribPointer(webglProgramRef.current.locations.position, 2, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.size);
    gl.enableVertexAttribArray(webglProgramRef.current.locations.size);
    gl.vertexAttribPointer(webglProgramRef.current.locations.size, 1, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.color);
    gl.enableVertexAttribArray(webglProgramRef.current.locations.color);
    gl.vertexAttribPointer(webglProgramRef.current.locations.color, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, webglBuffersRef.current.alpha);
    gl.enableVertexAttribArray(webglProgramRef.current.locations.alpha);
    gl.vertexAttribPointer(webglProgramRef.current.locations.alpha, 1, gl.FLOAT, false, 0, 0);
    
    // Enable blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    // Draw
    gl.drawArrays(gl.POINTS, 0, stars.length);
  }, [stars, mousePosition]);

  // Animation loop
  const animate = useCallback(() => {
    timeRef.current = performance.now();
    
    if (isWebGLSupported) {
      renderWebGL();
    } else {
      renderCanvas();
    }
    
    updateStars();
    updateShootingStars();
    
    animationIdRef.current = requestAnimationFrame(animate);
  }, [isWebGLSupported, renderWebGL, renderCanvas, updateStars, updateShootingStars]);

  // Handle resize
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    const webglCanvas = webglCanvasRef.current;
    
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    
    if (webglCanvas && glRef.current) {
      webglCanvas.width = window.innerWidth;
      webglCanvas.height = window.innerHeight;
      glRef.current.viewport(0, 0, webglCanvas.width, webglCanvas.height);
    }
  }, []);

  // Handle mouse move
  const handleMouseMove = useCallback((e: MouseEvent) => {
    setMousePosition({
      x: e.clientX / window.innerWidth,
      y: e.clientY / window.innerHeight
    });
  }, []);

  // Handle visibility change
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    } else {
      if (!animationIdRef.current) {
        animate();
      }
    }
  }, [animate]);

  // Initialize
  useEffect(() => {
    const canvas = canvasRef.current;
    const webglCanvas = webglCanvasRef.current;
    
    if (canvas) {
      ctxRef.current = canvas.getContext('2d');
      handleResize();
    }
    
    if (webglCanvas) {
      setupWebGL();
    }
    
    generateStars();
    
    // Add event listeners
    window.addEventListener('resize', handleResize);
    if (starfieldConfig.mouseParallax) {
      document.addEventListener('mousemove', handleMouseMove);
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (shootingStarIntervalRef.current) {
        clearInterval(shootingStarIntervalRef.current);
      }
    };
  }, [generateStars, handleMouseMove, handleResize, handleVisibilityChange, setupWebGL, starfieldConfig.mouseParallax]);

  // Setup WebGL buffers when stars change
  useEffect(() => {
    if (isWebGLSupported && stars.length > 0) {
      setupWebGLBuffers(stars);
    }
  }, [isWebGLSupported, stars, setupWebGLBuffers]);

  // Start animation
  useEffect(() => {
    if (stars.length > 0) {
      animate();
      setIsLoaded(true);
      
      // Setup shooting stars
      if (starfieldConfig.enableShootingStars) {
        shootingStarIntervalRef.current = setInterval(() => {
          if (Math.random() < 0.3) {
            createShootingStar();
          }
        }, starfieldConfig.shootingStarInterval);
      }
    }
    
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
      if (shootingStarIntervalRef.current) {
        clearInterval(shootingStarIntervalRef.current);
        shootingStarIntervalRef.current = null;
      }
    };
  }, [stars, animate, createShootingStar, starfieldConfig.enableShootingStars, starfieldConfig.shootingStarInterval]);

  return (
    <div className={`${styles.starfieldContainer} ${className} ${isLoaded ? styles.loaded : styles.loading}`}>
      <canvas 
        ref={canvasRef}
        className={`${styles.starfieldCanvas} ${!isWebGLSupported ? styles.active : ''}`}
        aria-hidden="true"
      />
      <canvas 
        ref={webglCanvasRef}
        className={`${styles.starfieldWebGL} ${isWebGLSupported ? styles.active : ''}`}
        aria-hidden="true"
      />
    </div>
  );
};

export default StarfieldBackground;