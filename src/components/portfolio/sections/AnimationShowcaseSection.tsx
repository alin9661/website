'use client';

import React, { useState } from 'react';
import { Play, Code, ExternalLink, Info } from 'lucide-react';
import { AnimationWrapper, useAnimationRegistry } from '../../../shared/components';

interface AnimationDemo {
  id: string;
  name: string;
  description: string;
  demoText: string;
  category: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  technologies: string[];
  features: string[];
}

const animationDemos: AnimationDemo[] = [
  {
    id: '01',
    name: 'Scrambled Decode',
    description: 'Text appears jumbled with random characters, then resolves to legible words',
    demoText: 'Welcome to the Future',
    category: 'Text Effects',
    complexity: 'Medium',
    technologies: ['CSS Animations', 'JavaScript', 'Video Parallax'],
    features: ['Cyberpunk aesthetic', 'Video background', 'Customizable characters']
  },
  {
    id: '02',
    name: '3D Flip Cards',
    description: 'Words flip on the Y-axis like rotating cards with perspective',
    demoText: 'Innovation Through Motion',
    category: 'Transforms',
    complexity: 'Simple',
    technologies: ['CSS 3D Transforms', 'Perspective', 'SVG Layers'],
    features: ['Hardware accelerated', 'Staggered timing', 'Layered backgrounds']
  },
  {
    id: '03',
    name: 'Morphing Text',
    description: 'Smooth warping transition between different phrases',
    demoText: 'Digital Transformation',
    category: 'Morphing',
    complexity: 'Complex',
    technologies: ['SVG Morphing', 'Canvas', 'Path Interpolation'],
    features: ['Smooth transitions', 'Starfield background', 'Vector-based']
  },
  {
    id: '04',
    name: 'Stroke Drawing',
    description: 'Letters are hand-drawn before filling, like calligraphy',
    demoText: 'Artistic Expression',
    category: 'Drawing',
    complexity: 'Medium',
    technologies: ['SVG Paths', 'Stroke Animation', 'Canvas Waves'],
    features: ['Natural drawing feel', 'Wave backgrounds', 'Custom timing']
  },
  {
    id: '05',
    name: 'Neon Glow',
    description: 'Letters emit periodic glow effects with pulsing intensity',
    demoText: 'Electric Dreams',
    category: 'Effects',
    complexity: 'Simple',
    technologies: ['CSS Shadows', 'Glow Effects', 'Isometric Design'],
    features: ['Retro aesthetic', 'City backdrop', 'Customizable colors']
  },
  {
    id: '06',
    name: 'Liquid Fill',
    description: 'Color rises inside hollow typography like filling with water',
    demoText: 'Fluid Dynamics',
    category: 'Fill Effects',
    complexity: 'Medium',
    technologies: ['CSS Clip-path', 'Masking', 'Photo Zoom'],
    features: ['Realistic fluid motion', 'Photo parallax', 'Smooth masking']
  },
  {
    id: '07',
    name: 'Bouncing Characters',
    description: 'Individual letters hop with subtle stochastic motion',
    demoText: 'Playful Animation',
    category: 'Physics',
    complexity: 'Medium',
    technologies: ['Physics Animation', 'Stochastic Timing', 'SVG Mountains'],
    features: ['Natural bounce', 'Mountain scenery', 'Random delays']
  },
  {
    id: '08',
    name: 'Slide Up Reveal',
    description: 'Text slides up when entering viewport with ripple effects',
    demoText: 'Scroll Interactions',
    category: 'Scroll',
    complexity: 'Simple',
    technologies: ['Intersection Observer', 'Canvas Ripples', 'Viewport Triggers'],
    features: ['Scroll-triggered', 'Water ripples', 'Mobile optimized']
  },
  {
    id: '09',
    name: '3D Parallax',
    description: 'Multi-layer depth with comic panel backgrounds',
    demoText: 'Dimensional Text',
    category: 'Parallax',
    complexity: 'Complex',
    technologies: ['3D Perspective', 'Parallax Layers', 'Comic Layout'],
    features: ['Depth perception', 'Comic storytelling', 'Mouse tracking']
  },
  {
    id: '10',
    name: 'Particle Dissolve',
    description: 'Text breaks into particles then reforms elsewhere',
    demoText: 'Particle Physics',
    category: 'Particles',
    complexity: 'Complex',
    technologies: ['Canvas Particles', 'Physics Engine', 'Dynamic Gradients'],
    features: ['Realistic physics', 'Gradient backgrounds', 'Reformation effects']
  }
];

const complexityColors = {
  'Simple': 'bg-green-100 text-green-800',
  'Medium': 'bg-yellow-100 text-yellow-800',
  'Complex': 'bg-red-100 text-red-800'
};

const AnimationCard: React.FC<{ demo: AnimationDemo; isActive: boolean; onClick: () => void }> = ({ 
  demo, 
  isActive, 
  onClick 
}) => {
  return (
    <div 
      className={`bg-white rounded-xl p-6 shadow-lg border-2 cursor-pointer transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
        isActive ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            {demo.name}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {demo.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-full ${complexityColors[demo.complexity]}`}>
            {demo.complexity}
          </span>
          {isActive && <Play className="w-4 h-4 text-blue-500" />}
        </div>
      </div>

      <div className="mb-4">
        <div className="text-xs text-gray-500 mb-1">Demo Text:</div>
        <div className="text-sm font-medium text-gray-900 bg-gray-50 rounded px-3 py-2">
          "{demo.demoText}"
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {demo.technologies.slice(0, 2).map((tech) => (
          <span
            key={tech}
            className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded"
          >
            {tech}
          </span>
        ))}
        {demo.technologies.length > 2 && (
          <span className="text-xs text-gray-500">
            +{demo.technologies.length - 2}
          </span>
        )}
      </div>

      <div className="text-xs text-blue-600 font-medium">
        Click to view animation →
      </div>
    </div>
  );
};

const AnimationShowcaseSection: React.FC = () => {
  const [selectedAnimation, setSelectedAnimation] = useState('01');
  const [filter, setFilter] = useState('all');
  const { isLoaded } = useAnimationRegistry();

  const categories = ['all', ...Array.from(new Set(animationDemos.map(d => d.category)))];
  const filteredDemos = filter === 'all' 
    ? animationDemos 
    : animationDemos.filter(d => d.category === filter);

  const selectedDemo = animationDemos.find(d => d.id === selectedAnimation);

  return (
    <section id="animations" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Animation Laboratory
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A collection of 10 unique text animations with dynamic backgrounds. 
            Each animation showcases different techniques and creative approaches 
            to web motion design.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                filter === category
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 shadow-sm'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Animation Grid */}
          <div className="lg:col-span-1 space-y-4 max-h-96 overflow-y-auto">
            {filteredDemos.map((demo) => (
              <AnimationCard
                key={demo.id}
                demo={demo}
                isActive={demo.id === selectedAnimation}
                onClick={() => setSelectedAnimation(demo.id)}
              />
            ))}
          </div>

          {/* Live Preview */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {selectedDemo?.name}
                  </h3>
                  <p className="text-gray-600">
                    {selectedDemo?.description}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                    <Code className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                    <ExternalLink className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                    <Info className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Animation Preview */}
              <div className="mb-6">
                <div className="bg-gradient-to-br from-gray-900 to-blue-900 rounded-xl p-8 min-h-64 flex items-center justify-center relative overflow-hidden">
                  {isLoaded ? (
                    <AnimationWrapper
                      animationId={selectedAnimation}
                      text={selectedDemo?.demoText || 'Sample Text'}
                      className="text-white text-3xl font-bold"
                      config={{
                        trigger: 'manual',
                        autoStart: true,
                        loop: true
                      }}
                    />
                  ) : (
                    <div className="text-white text-center">
                      <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
                      <div>Loading animation registry...</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Technical Details */}
              {selectedDemo && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Technologies Used:</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedDemo.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Key Features:</h4>
                    <ul className="space-y-1">
                      {selectedDemo.features.map((feature, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-start">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Technical Notes */}
        <div className="mt-16 bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Technical Implementation Notes
          </h3>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                60
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">FPS Target</h4>
              <p className="text-sm text-gray-600">
                All animations are optimized for 60fps performance across devices
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                50
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">KB Bundle Size</h4>
              <p className="text-sm text-gray-600">
                Each animation component is code-split and lazy-loaded
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                A11Y
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Accessibility</h4>
              <p className="text-sm text-gray-600">
                Respects prefers-reduced-motion and screen reader compatibility
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-3xl font-bold mb-4">
              Want Custom Animations for Your Project?
            </h3>
            <p className="text-xl text-blue-100 mb-6 max-w-2xl mx-auto">
              These are just examples of what's possible. Let's create something 
              unique and tailored specifically for your brand and audience.
            </p>
            <button
              onClick={() => {
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                  const navHeight = 80;
                  const elementPosition = contactSection.getBoundingClientRect().top;
                  const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                  window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
              }}
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
            >
              Discuss Your Animation Needs
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnimationShowcaseSection;