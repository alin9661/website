import { useCallback, useRef } from 'react';
import { Particle, ParticleForce, ParticlePhysicsOptions } from '../types';

interface WindField {
  x: number;
  y: number;
  strength: number;
  direction: number;
  turbulence: number;
}

interface GravityWell {
  x: number;
  y: number;
  mass: number;
  radius: number;
  type: 'attract' | 'repel';
}

interface PhysicsField {
  windFields: WindField[];
  gravityWells: GravityWell[];
  globalWind: { x: number; y: number };
  turbulence: number;
  flocking: {
    enabled: boolean;
    separationRadius: number;
    alignmentRadius: number;
    cohesionRadius: number;
    separationStrength: number;
    alignmentStrength: number;
    cohesionStrength: number;
  };
}

export const useAdvancedPhysics = () => {
  const fieldRef = useRef<PhysicsField>({
    windFields: [],
    gravityWells: [],
    globalWind: { x: 0, y: 0 },
    turbulence: 0.1,
    flocking: {
      enabled: false,
      separationRadius: 30,
      alignmentRadius: 50,
      cohesionRadius: 80,
      separationStrength: 0.5,
      alignmentStrength: 0.1,
      cohesionStrength: 0.1
    }
  });

  // Apply wind forces with turbulence
  const applyWind = useCallback((
    particles: Particle[], 
    deltaTime: number,
    windStrength: number = 0.05
  ) => {
    const dt = deltaTime * 0.001;
    const field = fieldRef.current;

    particles.forEach(particle => {
      // Global wind
      particle.velocityX += field.globalWind.x * windStrength * dt;
      particle.velocityY += field.globalWind.y * windStrength * dt;

      // Local wind fields
      field.windFields.forEach(windField => {
        const dx = particle.currentX - windField.x;
        const dy = particle.currentY - windField.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 200) { // Wind field radius
          const influence = 1 - (distance / 200);
          const windX = Math.cos(windField.direction) * windField.strength * influence;
          const windY = Math.sin(windField.direction) * windField.strength * influence;

          // Add turbulence
          const turbulenceX = (Math.random() - 0.5) * windField.turbulence;
          const turbulenceY = (Math.random() - 0.5) * windField.turbulence;

          particle.velocityX += (windX + turbulenceX) * dt;
          particle.velocityY += (windY + turbulenceY) * dt;
        }
      });

      // Global turbulence
      particle.velocityX += (Math.random() - 0.5) * field.turbulence * dt;
      particle.velocityY += (Math.random() - 0.5) * field.turbulence * dt;
    });
  }, []);

  // Apply gravity wells (attraction/repulsion points)
  const applyGravityWells = useCallback((particles: Particle[], deltaTime: number) => {
    const dt = deltaTime * 0.001;
    const field = fieldRef.current;

    particles.forEach(particle => {
      field.gravityWells.forEach(well => {
        const dx = well.x - particle.currentX;
        const dy = well.y - particle.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0 && distance < well.radius) {
          // Calculate gravitational force
          const force = (well.mass * particle.mass) / (distance * distance);
          const normalizedX = dx / distance;
          const normalizedY = dy / distance;

          const forceX = normalizedX * force * dt;
          const forceY = normalizedY * force * dt;

          if (well.type === 'attract') {
            particle.velocityX += forceX;
            particle.velocityY += forceY;
          } else {
            particle.velocityX -= forceX;
            particle.velocityY -= forceY;
          }
        }
      });
    });
  }, []);

  // Apply flocking behavior (separation, alignment, cohesion)
  const applyFlocking = useCallback((particles: Particle[], deltaTime: number) => {
    const dt = deltaTime * 0.001;
    const field = fieldRef.current;

    if (!field.flocking.enabled) return;

    particles.forEach((particle, i) => {
      let separationX = 0, separationY = 0, separationCount = 0;
      let alignmentX = 0, alignmentY = 0, alignmentCount = 0;
      let cohesionX = 0, cohesionY = 0, cohesionCount = 0;

      // Check against other particles
      particles.forEach((other, j) => {
        if (i === j) return;

        const dx = particle.currentX - other.currentX;
        const dy = particle.currentY - other.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Separation
        if (distance < field.flocking.separationRadius && distance > 0) {
          separationX += dx / distance;
          separationY += dy / distance;
          separationCount++;
        }

        // Alignment
        if (distance < field.flocking.alignmentRadius && distance > 0) {
          alignmentX += other.velocityX;
          alignmentY += other.velocityY;
          alignmentCount++;
        }

        // Cohesion
        if (distance < field.flocking.cohesionRadius && distance > 0) {
          cohesionX += other.currentX;
          cohesionY += other.currentY;
          cohesionCount++;
        }
      });

      // Apply separation
      if (separationCount > 0) {
        separationX /= separationCount;
        separationY /= separationCount;
        particle.velocityX += separationX * field.flocking.separationStrength * dt;
        particle.velocityY += separationY * field.flocking.separationStrength * dt;
      }

      // Apply alignment
      if (alignmentCount > 0) {
        alignmentX /= alignmentCount;
        alignmentY /= alignmentCount;
        particle.velocityX += (alignmentX - particle.velocityX) * field.flocking.alignmentStrength * dt;
        particle.velocityY += (alignmentY - particle.velocityY) * field.flocking.alignmentStrength * dt;
      }

      // Apply cohesion
      if (cohesionCount > 0) {
        cohesionX /= cohesionCount;
        cohesionY /= cohesionCount;
        const cohesionForceX = (cohesionX - particle.currentX) * field.flocking.cohesionStrength * dt;
        const cohesionForceY = (cohesionY - particle.currentY) * field.flocking.cohesionStrength * dt;
        particle.velocityX += cohesionForceX;
        particle.velocityY += cohesionForceY;
      }
    });
  }, []);

  // Apply boundary forces (keep particles within screen)
  const applyBoundaryForces = useCallback((
    particles: Particle[], 
    canvasWidth: number, 
    canvasHeight: number,
    deltaTime: number
  ) => {
    const dt = deltaTime * 0.001;
    const boundary = 100; // Distance from edge where force starts
    const forceStrength = 500;

    particles.forEach(particle => {
      // Left boundary
      if (particle.currentX < boundary) {
        const force = (boundary - particle.currentX) / boundary * forceStrength;
        particle.velocityX += force * dt;
      }

      // Right boundary
      if (particle.currentX > canvasWidth - boundary) {
        const force = (particle.currentX - (canvasWidth - boundary)) / boundary * forceStrength;
        particle.velocityX -= force * dt;
      }

      // Top boundary
      if (particle.currentY < boundary) {
        const force = (boundary - particle.currentY) / boundary * forceStrength;
        particle.velocityY += force * dt;
      }

      // Bottom boundary
      if (particle.currentY > canvasHeight - boundary) {
        const force = (particle.currentY - (canvasHeight - boundary)) / boundary * forceStrength;
        particle.velocityY -= force * dt;
      }
    });
  }, []);

  // Apply elastic collisions between particles
  const applyParticleCollisions = useCallback((particles: Particle[], deltaTime: number) => {
    const dt = deltaTime * 0.001;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];

        const dx = p2.currentX - p1.currentX;
        const dy = p2.currentY - p1.currentY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = p1.size + p2.size;

        if (distance < minDistance && distance > 0) {
          // Normalize collision vector
          const nx = dx / distance;
          const ny = dy / distance;

          // Relative velocity
          const dvx = p2.velocityX - p1.velocityX;
          const dvy = p2.velocityY - p1.velocityY;

          // Relative velocity in collision normal direction
          const dvn = dvx * nx + dvy * ny;

          // Do not resolve if velocities are separating
          if (dvn > 0) continue;

          // Collision impulse
          const impulse = 2 * dvn / (p1.mass + p2.mass);

          // Update velocities
          p1.velocityX += impulse * p2.mass * nx;
          p1.velocityY += impulse * p2.mass * ny;
          p2.velocityX -= impulse * p1.mass * nx;
          p2.velocityY -= impulse * p1.mass * ny;

          // Separate particles
          const overlap = minDistance - distance;
          const separationX = nx * overlap * 0.5;
          const separationY = ny * overlap * 0.5;

          p1.currentX -= separationX;
          p1.currentY -= separationY;
          p2.currentX += separationX;
          p2.currentY += separationY;
        }
      }
    }
  }, []);

  // Create wind field
  const createWindField = useCallback((
    x: number, 
    y: number, 
    strength: number, 
    direction: number,
    turbulence: number = 0.1
  ) => {
    const windField: WindField = { x, y, strength, direction, turbulence };
    fieldRef.current.windFields.push(windField);
    return windField;
  }, []);

  // Create gravity well
  const createGravityWell = useCallback((
    x: number, 
    y: number, 
    mass: number, 
    radius: number,
    type: 'attract' | 'repel' = 'attract'
  ) => {
    const well: GravityWell = { x, y, mass, radius, type };
    fieldRef.current.gravityWells.push(well);
    return well;
  }, []);

  // Update global wind
  const setGlobalWind = useCallback((x: number, y: number) => {
    fieldRef.current.globalWind = { x, y };
  }, []);

  // Update turbulence
  const setTurbulence = useCallback((turbulence: number) => {
    fieldRef.current.turbulence = turbulence;
  }, []);

  // Enable/disable flocking
  const setFlocking = useCallback((enabled: boolean, options?: Partial<PhysicsField['flocking']>) => {
    fieldRef.current.flocking.enabled = enabled;
    if (options) {
      Object.assign(fieldRef.current.flocking, options);
    }
  }, []);

  // Clear all fields
  const clearFields = useCallback(() => {
    fieldRef.current.windFields = [];
    fieldRef.current.gravityWells = [];
    fieldRef.current.globalWind = { x: 0, y: 0 };
  }, []);

  // Get field state
  const getFieldState = useCallback(() => {
    return { ...fieldRef.current };
  }, []);

  return {
    // Physics application methods
    applyWind,
    applyGravityWells,
    applyFlocking,
    applyBoundaryForces,
    applyParticleCollisions,

    // Field creation methods
    createWindField,
    createGravityWell,
    setGlobalWind,
    setTurbulence,
    setFlocking,
    clearFields,
    getFieldState
  };
};