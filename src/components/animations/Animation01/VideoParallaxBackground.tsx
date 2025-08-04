'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './VideoParallaxBackground.module.css';

interface VideoParallaxBackgroundProps {
  videoSources?: string[];
  parallaxIntensity?: number;
  fallbackGradient?: {
    colors: string[];
    direction?: string;
  };
}

const VideoParallaxBackground: React.FC<VideoParallaxBackgroundProps> = ({
  videoSources = [],
  parallaxIntensity = 0.3,
  fallbackGradient = {
    colors: ['#1a1a2e', '#16213e', '#0f3460'],
    direction: '45deg'
  }
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Parallax scroll effect
  const updateParallax = () => {
    if (!containerRef.current) return;

    const scrollY = window.pageYOffset;
    const rate = scrollY * -parallaxIntensity;
    
    containerRef.current.style.transform = `translate3d(0, ${rate}px, 0)`;
    
    ticking.current = false;
  };

  const requestParallaxUpdate = () => {
    if (!ticking.current) {
      requestAnimationFrame(updateParallax);
      ticking.current = true;
    }
  };

  // Setup video
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVideoLoad = () => {
      setVideoLoaded(true);
      setVideoError(false);
    };

    const handleVideoError = () => {
      setVideoError(true);
      setVideoLoaded(false);
      console.warn('Video failed to load, using fallback gradient');
    };

    video.addEventListener('loadeddata', handleVideoLoad);
    video.addEventListener('error', handleVideoError);

    // Attempt to play video (muted autoplay)
    video.play().catch(() => {
      console.warn('Video autoplay failed');
    });

    return () => {
      video.removeEventListener('loadeddata', handleVideoLoad);
      video.removeEventListener('error', handleVideoError);
    };
  }, []);

  // Setup parallax scrolling
  useEffect(() => {
    window.addEventListener('scroll', requestParallaxUpdate, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', requestParallaxUpdate);
    };
  }, [parallaxIntensity]);

  // Handle visibility for performance
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {
          // Ignore play errors when visibility changes
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const gradientStyle = {
    background: `linear-gradient(${fallbackGradient.direction}, ${fallbackGradient.colors.join(', ')})`
  };

  return (
    <div className={styles.videoBackground} ref={containerRef}>
      {/* Video element */}
      {videoSources.length > 0 && !videoError && (
        <video
          ref={videoRef}
          className={`${styles.backgroundVideo} ${videoLoaded ? styles.loaded : ''}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        >
          {videoSources.map((src, index) => (
            <source
              key={index}
              src={src}
              type={src.includes('.mp4') ? 'video/mp4' : 'video/webm'}
            />
          ))}
        </video>
      )}
      
      {/* Fallback gradient background */}
      <div 
        className={`${styles.fallbackBackground} ${
          (!videoLoaded || videoError) ? styles.visible : ''
        }`}
        style={gradientStyle}
      />
      
      {/* Overlay for better text readability */}
      <div className={styles.overlay} />
      
      {/* Loading indicator */}
      {!videoLoaded && !videoError && videoSources.length > 0 && (
        <div className={styles.loadingIndicator}>
          <div className={styles.spinner} />
        </div>
      )}
    </div>
  );
};

export default VideoParallaxBackground;