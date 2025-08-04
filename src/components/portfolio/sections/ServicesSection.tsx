'use client';

import React from 'react';
import { 
  Code, 
  Palette, 
  Zap, 
  Globe, 
  Smartphone, 
  Database,
  Layers,
  Sparkles,
  CheckCircle
} from 'lucide-react';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  technologies: string[];
  priceRange: string;
  gradient: string;
}

const services: Service[] = [
  {
    id: 'web-development',
    title: 'Interactive Web Development',
    description: 'Custom web applications with stunning animations and seamless user experiences that captivate and convert.',
    icon: <Code className="w-8 h-8" />,
    features: [
      'Custom React/Next.js Applications',
      'Advanced CSS Animations & Transitions',
      'WebGL & Three.js 3D Experiences',
      'Performance Optimization',
      'Responsive Design',
      'SEO & Accessibility'
    ],
    technologies: ['React', 'Next.js', 'TypeScript', 'Three.js', 'Framer Motion'],
    priceRange: '$5,000 - $25,000',
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'animation-design',
    title: 'Animation & Motion Design',
    description: 'Bring your brand to life with custom animations that tell your story and engage your audience.',
    icon: <Sparkles className="w-8 h-8" />,
    features: [
      'Custom Animation Systems',
      'Interactive Micro-interactions',
      'SVG & Canvas Animations',
      'Loading & Transition Effects',
      'Scroll-triggered Animations',
      'Mobile-optimized Motion'
    ],
    technologies: ['CSS3', 'GSAP', 'Framer Motion', 'Lottie', 'After Effects'],
    priceRange: '$2,000 - $15,000',
    gradient: 'from-purple-500 to-pink-500'
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design & Prototyping',
    description: 'User-centered design solutions that balance aesthetics with functionality and usability.',
    icon: <Palette className="w-8 h-8" />,
    features: [
      'User Research & Analysis',
      'Wireframing & Prototyping',
      'Design Systems Creation',
      'Interactive Prototypes',
      'Usability Testing',
      'Design Handoff & Documentation'
    ],
    technologies: ['Figma', 'Adobe Creative Suite', 'Principle', 'InVision', 'Miro'],
    priceRange: '$3,000 - $20,000',
    gradient: 'from-green-500 to-emerald-500'
  },
  {
    id: 'fullstack-development',
    title: 'Full-Stack Development',
    description: 'End-to-end application development from database design to deployment and maintenance.',
    icon: <Database className="w-8 h-8" />,
    features: [
      'Backend API Development',
      'Database Design & Optimization',
      'Cloud Infrastructure Setup',
      'Authentication & Security',
      'Third-party Integrations',
      'Performance Monitoring'
    ],
    technologies: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
    priceRange: '$8,000 - $40,000',
    gradient: 'from-orange-500 to-red-500'
  },
  {
    id: 'consulting',
    title: 'Technical Consulting',
    description: 'Strategic guidance on technology choices, architecture decisions, and development best practices.',
    icon: <Zap className="w-8 h-8" />,
    features: [
      'Technology Stack Consultation',
      'Code Review & Optimization',
      'Performance Audits',
      'Team Training & Mentorship',
      'Architecture Planning',
      'Development Process Improvement'
    ],
    technologies: ['Various', 'Best Practices', 'Methodologies'],
    priceRange: '$150 - $300/hour',
    gradient: 'from-indigo-500 to-purple-500'
  },
  {
    id: 'maintenance',
    title: 'Website Maintenance & Support',
    description: 'Ongoing support, updates, and optimization to keep your web presence running smoothly.',
    icon: <Globe className="w-8 h-8" />,
    features: [
      'Regular Updates & Security Patches',
      'Performance Monitoring',
      'Bug Fixes & Troubleshooting',
      'Content Management',
      'Analytics & Reporting',
      '24/7 Support Available'
    ],
    technologies: ['Various', 'Monitoring Tools', 'Analytics'],
    priceRange: '$500 - $2,000/month',
    gradient: 'from-teal-500 to-blue-500'
  }
];

const ServiceCard: React.FC<{ service: Service; index: number }> = ({ service, index }) => {
  return (
    <div 
      className="group"
      style={{ animationDelay: `${index * 200}ms` }}
    >
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 h-full">
        {/* Header */}
        <div className="mb-6">
          <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${service.gradient} text-white mb-4`}>
            {service.icon}
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            {service.title}
          </h3>
          <p className="text-gray-600 leading-relaxed">
            {service.description}
          </p>
        </div>

        {/* Features */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">What's Included:</h4>
          <ul className="space-y-2">
            {service.features.map((feature, i) => (
              <li key={i} className="flex items-start text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Technologies */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Technologies:</h4>
          <div className="flex flex-wrap gap-2">
            {service.technologies.map((tech) => (
              <span
                key={tech}
                className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div className="mt-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-gray-500">Starting at</div>
              <div className="text-xl font-bold text-gray-900">{service.priceRange}</div>
            </div>
          </div>
          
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
            className={`w-full bg-gradient-to-r ${service.gradient} hover:shadow-lg text-white py-3 px-6 rounded-lg font-medium transition-all duration-300 transform hover:scale-105`}
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

const ServicesSection: React.FC = () => {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Services & Expertise
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From concept to deployment, I offer comprehensive web development services 
            that combine technical excellence with creative innovation.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>

        {/* Process Section */}
        <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-3xl p-8 lg:p-12">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              My Development Process
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A proven methodology that ensures quality results and client satisfaction
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Discovery',
                description: 'Understanding your goals, audience, and requirements',
                icon: <Layers className="w-6 h-6" />
              },
              {
                step: '02',
                title: 'Design',
                description: 'Creating wireframes, prototypes, and visual designs',
                icon: <Palette className="w-6 h-6" />
              },
              {
                step: '03',
                title: 'Development',
                description: 'Building with clean, efficient, and scalable code',
                icon: <Code className="w-6 h-6" />
              },
              {
                step: '04',
                title: 'Launch',
                description: 'Testing, deployment, and ongoing support',
                icon: <Globe className="w-6 h-6" />
              }
            ].map((process, index) => (
              <div key={process.step} className="text-center">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl mb-4">
                    {process.icon}
                  </div>
                  <div className="text-sm font-bold text-blue-600 mb-2">
                    STEP {process.step}
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                    {process.title}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {process.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-3xl font-bold mb-4">
              Ready to Bring Your Vision to Life?
            </h3>
            <p className="text-xl text-blue-100 mb-6 max-w-2xl mx-auto">
              Let's discuss your project and explore how we can create something 
              extraordinary together.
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
              Start Your Project
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;