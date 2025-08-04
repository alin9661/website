'use client';

import React from 'react';
import { AnimationComponentProps } from '../types';

const FallbackAnimation: React.FC<AnimationComponentProps> = ({ 
  text, 
  className = '', 
  onAnimationComplete 
}) => {
  React.useEffect(() => {
    // Call completion callback after a short delay to simulate animation
    const timer = setTimeout(() => {
      onAnimationComplete?.();
    }, 1000);

    return () => clearTimeout(timer);
  }, [onAnimationComplete]);

  return (
    <div className={`fallback-animation ${className}`}>
      <div className="text-content animate-fade-in">
        {Array.isArray(text) ? text.join(' ') : text}
      </div>
      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 1s ease-in-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default FallbackAnimation;