'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { WaveCanvasProps, WaveLayer } from './types';
import styles from './WaveCanvasBackground.module.css';

const WaveCanvasBackground: React.FC<WaveCanvasProps> = ({
  width,
  height,
  layers,
  phase,
  isPaused,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const lastPhaseRef = useRef<number>(0);

  // Draw a single wave layer
  const drawWave = useCallback((
    ctx: CanvasRenderingContext2D,
    layer: WaveLayer,
    wavePhase: number,
    canvasWidth: number,
    canvasHeight: number
  ) => {
    ctx.save();
    
    // Set layer properties
    ctx.globalAlpha = layer.opacity;
    ctx.fillStyle = layer.color;
    if (layer.blendMode) {
      ctx.globalCompositeOperation = layer.blendMode;
    }

    // Create wave path
    ctx.beginPath();
    
    // Start from bottom-left corner
    ctx.moveTo(0, canvasHeight);
    
    // Calculate wave parameters
    const amplitude = layer.amplitude;
    const frequency = layer.frequency;
    const speed = layer.speed;
    const layerPhase = wavePhase * speed + (layer.phaseOffset || 0);
    
    // Generate wave points
    const resolution = 2; // Lower values = higher resolution
    for (let x = 0; x <= canvasWidth; x += resolution) {
      // Primary wave
      const normalizedX = (x / canvasWidth) * frequency * Math.PI * 2;
      const y = Math.sin(normalizedX + layerPhase) * amplitude;
      
      // Add secondary harmonics for more natural waves
      const harmonic1 = Math.sin(normalizedX * 2 + layerPhase * 1.5) * (amplitude * 0.3);
      const harmonic2 = Math.sin(normalizedX * 0.5 + layerPhase * 0.8) * (amplitude * 0.2);
      
      const finalY = canvasHeight - (y + harmonic1 + harmonic2) - amplitude - 50;
      
      if (x === 0) {
        ctx.moveTo(x, finalY);
      } else {
        ctx.lineTo(x, finalY);
      }
    }
    
    // Close the path to create filled shape
    ctx.lineTo(canvasWidth, canvasHeight);
    ctx.lineTo(0, canvasHeight);
    ctx.closePath();
    
    // Fill the wave
    ctx.fill();
    
    ctx.restore();
  }, []);

  // Render all wave layers
  const renderWaves = useCallback((
    ctx: CanvasRenderingContext2D,
    wavePhase: number
  ) => {
    const canvas = ctx.canvas;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Sort layers by z-index and render from back to front
    const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);
    
    sortedLayers.forEach(layer => {
      drawWave(ctx, layer, wavePhase, canvasWidth, canvasHeight);
    });
  }, [layers, drawWave]);

  // Animation loop
  const animate = useCallback(() => {
    if (isPaused) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!canvas || !ctx) return;
    
    // Only render if phase has changed significantly
    if (Math.abs(phase - lastPhaseRef.current) > 0.01) {
      renderWaves(ctx, phase);
      lastPhaseRef.current = phase;
    }
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [isPaused, phase, renderWaves]);

  // Setup canvas and start animation
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!canvas || !ctx) return;
    
    // Set canvas size
    canvas.width = width;
    canvas.height = height;
    
    // Enable hardware acceleration
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // Initial render
    renderWaves(ctx, phase);
    
    // Start animation loop
    if (!isPaused) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [width, height, renderWaves, phase, isPaused, animate]);

  // Handle phase changes
  useEffect(() => {
    if (!isPaused) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      
      if (canvas && ctx) {
        renderWaves(ctx, phase);
      }
    }
  }, [phase, isPaused, renderWaves]);

  // Handle pause/resume
  useEffect(() => {
    if (isPaused) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    } else {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [isPaused, animate]);

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.waveCanvas} ${className}`}
      width={width}
      height={height}
      aria-hidden="true"
      style={{
        width: `${width}px`,
        height: `${height}px`
      }}
    />
  );
};

export default WaveCanvasBackground;