'use client';

import React, { useState } from 'react';
import { ExternalLink, Github, Zap, Brain, ShoppingCart } from 'lucide-react';
import { AnimationWrapper } from '../../../shared/components';

interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  imageUrl: string;
  projectUrl?: string;
  githubUrl?: string;
  featured: boolean;
  icon: React.ReactNode;
  category: string;
}

const projects: Project[] = [
  {
    id: 'neural-viz',
    title: 'Neural Network Visualizer',
    description: 'Interactive 3D visualization of deep learning models',
    longDescription: 'A comprehensive tool for visualizing neural network architectures and training processes in real-time. Features interactive 3D models, dynamic weight visualization, and live training metrics.',
    technologies: ['Three.js', 'React', 'TensorFlow.js', 'WebGL', 'TypeScript'],
    imageUrl: '/projects/neural-viz.jpg',
    projectUrl: 'https://neural-viz.demo.com',
    githubUrl: 'https://github.com/aaronlin/neural-viz',
    featured: true,
    icon: <Brain className="w-6 h-6" />,
    category: 'AI/ML'
  },
  {
    id: 'quantum-sim',
    title: 'Quantum State Simulator',
    description: 'Real-time quantum computing state visualization',
    longDescription: 'An educational tool that simulates and visualizes quantum computing states and operations. Includes interactive quantum circuits, state vector animations, and quantum algorithm demonstrations.',
    technologies: ['WebGL', 'TypeScript', 'Web Workers', 'Canvas API', 'Mathematical.js'],
    imageUrl: '/projects/quantum-sim.jpg',
    projectUrl: 'https://quantum-sim.demo.com',
    githubUrl: 'https://github.com/aaronlin/quantum-sim',
    featured: true,
    icon: <Zap className="w-6 h-6" />,
    category: 'Scientific'
  },
  {
    id: 'ar-shopping',
    title: 'AR Shopping Experience',
    description: 'Augmented reality e-commerce platform',
    longDescription: 'A revolutionary shopping experience that allows customers to visualize products in their space using AR technology. Features product modeling, real-time lighting, and seamless checkout integration.',
    technologies: ['WebXR', 'React', 'Node.js', 'Three.js', 'Computer Vision'],
    imageUrl: '/projects/ar-shopping.jpg',
    projectUrl: 'https://ar-shopping.demo.com',
    githubUrl: 'https://github.com/aaronlin/ar-shopping',
    featured: true,
    icon: <ShoppingCart className="w-6 h-6" />,
    category: 'E-commerce'
  },
  {
    id: 'data-flow',
    title: 'Interactive Data Flow',
    description: 'Real-time data pipeline visualization',
    longDescription: 'A dashboard for monitoring complex data pipelines with beautiful animations and real-time updates. Helps teams understand data flow and identify bottlenecks.',
    technologies: ['D3.js', 'React', 'WebSocket', 'Python', 'Redis'],
    imageUrl: '/projects/data-flow.jpg',
    projectUrl: 'https://data-flow.demo.com',
    featured: false,
    icon: <Zap className="w-6 h-6" />,
    category: 'Data'
  },
  {
    id: 'motion-designer',
    title: 'Motion Design Studio',
    description: 'Browser-based animation creation tool',
    longDescription: 'A comprehensive motion design tool that runs entirely in the browser. Features timeline editing, keyframe animation, and export capabilities.',
    technologies: ['Canvas API', 'React', 'TypeScript', 'FFmpeg.wasm', 'WebAssembly'],
    imageUrl: '/projects/motion-designer.jpg',
    githubUrl: 'https://github.com/aaronlin/motion-designer',
    featured: false,
    icon: <Brain className="w-6 h-6" />,
    category: 'Creative Tools'
  },
  {
    id: 'realtime-collab',
    title: 'Realtime Collaboration',
    description: 'Multi-user design collaboration platform',
    longDescription: 'A platform enabling real-time collaboration on design projects with live cursors, comments, and version control.',
    technologies: ['WebRTC', 'Socket.io', 'React', 'MongoDB', 'Operational Transform'],
    imageUrl: '/projects/realtime-collab.jpg',
    projectUrl: 'https://collab.demo.com',
    featured: false,
    icon: <ShoppingCart className="w-6 h-6" />,
    category: 'Collaboration'
  }
];

const ProjectCard: React.FC<{ project: Project; index: number }> = ({ project, index }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="group perspective-1000"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div className={`relative w-full h-96 transition-transform duration-700 transform-style-preserve-3d ${
        isFlipped ? 'rotate-y-180' : ''
      }`}>
        {/* Front of card */}
        <div className="absolute inset-0 w-full h-full backface-hidden">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 h-full overflow-hidden hover:shadow-xl transition-shadow duration-300">
            <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 relative overflow-hidden">
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="absolute top-4 left-4 p-3 bg-white/20 backdrop-blur-sm rounded-lg">
                {project.icon}
              </div>
              <div className="absolute bottom-4 left-4 text-white">
                <div className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
                  {project.category}
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {project.title}
              </h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {project.description}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{project.technologies.length - 3} more
                  </span>
                )}
              </div>

              <div className="text-sm text-blue-600 font-medium">
                Hover to learn more →
              </div>
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180">
          <div className="bg-gradient-to-br from-gray-900 to-blue-900 rounded-xl shadow-lg h-full p-6 text-white flex flex-col">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-white/20 rounded-lg mr-3">
                {project.icon}
              </div>
              <h3 className="text-xl font-bold">{project.title}</h3>
            </div>
            
            <p className="text-gray-200 text-sm mb-4 flex-grow">
              {project.longDescription}
            </p>
            
            <div className="mb-4">
              <div className="text-xs text-gray-300 mb-2">Technologies:</div>
              <div className="flex flex-wrap gap-1">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs bg-white/20 px-2 py-1 rounded-full"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-auto">
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  <ExternalLink size={16} />
                  View Project
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  <Github size={16} />
                  Code
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectsSection: React.FC = () => {
  const [filter, setFilter] = useState('all');
  const categories = ['all', ...Array.from(new Set(projects.map(p => p.category)))];
  
  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(p => p.category === filter);

  return (
    <section id="projects" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <AnimationWrapper
            animationId="02"
            text="Featured Projects"
            className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6"
            config={{
              duration: 1500,
              trigger: 'onScroll'
            }}
          />
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A showcase of my recent work spanning AI/ML, scientific computing, 
            e-commerce, and creative tools. Each project represents a unique challenge 
            and innovative solution.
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
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Let's Build Something Amazing Together
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Have a project in mind? I'm always excited to take on new challenges 
              and create innovative solutions that push the boundaries of what's possible.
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
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
            >
              Start a Project
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
};

export default ProjectsSection;